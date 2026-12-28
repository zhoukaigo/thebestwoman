"""Render the animation with this project's diploma and the existing stereo mix.
Run from any directory. Specify --frame SECONDS to render a single proof instead.
Requires g++ with OpenMP, FFmpeg with libx264 and libass, and diploma.py dependencies.
"""
import argparse
from pathlib import Path
import shutil
import subprocess as sp
import sys
import tempfile

tools = Path(__file__).resolve().parent
root = tools.parent
site = root/'dist' if (root/'dist/index.html').exists() else root
assets = site/'assets'
video = assets/'ceremony.mp4'
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--frame', type=float, help='Single frame, 0 to 59.99 seconds')
args.add_argument('--output', type=Path, help='Output MP4 or PNG')
options = args.parse_args()
if options.frame is not None and not 0 <= options.frame < 60:
    args.error('frame position must be in [0, 60)')
target = (options.output or Path('frame.png' if options.frame is not None else 'ceremony-preview.mp4')).resolve()
if target == video.resolve():
    args.error('Choose a separate output file, then check the result before replacing the original.')

with tempfile.TemporaryDirectory() as scratch:
    tmp = Path(scratch)

    def run(*items):
        sp.run(items, cwd=tmp, check=True)

    run(sys.executable, '-B', tools/'diploma.py', site, '--stage')
    shutil.copyfile(tools/'dialogue.lip', tmp/'stage.lip')
    shutil.copyfile(tools/'titles.ass', tmp/'titles.ass')
    run('ffmpeg', '-v', 'error', '-i', assets/'diploma-2026.png', '-s', '900x636', 'stagecert.ppm')
    run('g++', '-std=c++17', '-O3', '-ffast-math', '-fopenmp', tools/'ceremony.cpp', '-o', 'render')
    if options.frame is not None:
        stamp = f'{options.frame:.6f}'
        run('./render', 'stage', '1600', 'stills', stamp)
        run('ffmpeg', '-v', 'error', '-y', '-i', 'stage'+stamp+'.ppm', '-frames:v', '1', target)
    else:
        with sp.Popen(['./render', 'stage', '1600'], cwd=tmp, stdout=sp.PIPE) as rendering:
            try:
                sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                        '-s', '1600x900', '-r', '24', '-i', 'pipe:0', '-i', video, '-map', '0:v', '-map', '1:a',
                        '-vf', 'scale=1280:720:flags=lanczos:out_color_matrix=bt709,format=yuv420p,ass=titles.ass',
                        '-c:v', 'libx264', '-threads', '4', '-crf', '20', '-profile:v', 'high', '-level', '3.1',
                        '-maxrate', '855k', '-bufsize', '1400k', '-g', '48', '-colorspace', 'bt709',
                        '-color_trc', 'bt709', '-color_primaries', 'bt709', '-c:a', 'copy', '-map_metadata', '1',
                        '-movflags', '+faststart', target], cwd=tmp, stdin=rendering.stdout, check=True)
            finally:
                rendering.stdout.close()
            if rendering.wait() != 0:
                raise RuntimeError('Animation failed to render')
        run('ffmpeg', '-v', 'error', '-y', '-ss', '32.06', '-i', target, '-frames:v', '1',
            '-q:v', '2', target.with_suffix('.jpg'))
print(target)
