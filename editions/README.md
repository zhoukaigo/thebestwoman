# THE BEST WOMAN · 世界最优秀女性奖

[2022 年原站](https://thebestwoman.top/) · [年度颁授典礼](./index.html#gala)

原站与前两辑保留在各自的入口。独立静态目录 editions/ 内共有十五版，默认进入年度颁授典礼，可从页首右侧的四格图标切换、收藏和复制当前页面的直达链接。用 HTTP 服务打开本目录后，第三辑的五个站点入口如下。

| 第三辑 | 主要内容 |
| --- | --- |
| [年度颁授典礼](./index.html#gala) | 典礼视频、年度证书、评审档案与双语纪念册 |
| [理事会公告](./index.html#council) | 年度决定、授奖词及奖项沿革 |
| [评审委员会年报](./index.html#jury) | 调阅评委意见与审议日程 |
| [数字档案馆](./index.html#register) | 检索历届名录与原始证书 |
| [新闻中心](./index.html#media) | 报道资料、媒体问答与图片下载 |

每版含中文及英文首页、五份年度公报、评审报告、日程、章程、典礼、两篇讲话、照片、奖章、名录、编目说明与新闻页。示例路径为 #council/2026、#gala/en/speech、#register/notes。

- records.js 保存本站中英双语史料与创作文案。institute.js 管理本辑各页面，institute.css 管理版式，bulletin.js 在浏览器本地排版并生成单页图像型 A4 公报 PDF。
- ceremony-data.js 维护本届的中英双语稿件。ceremony.js 驱动图集、议程与档案附件。音乐仅在主动播放后载入，切换页面或关闭影集时停止播放。
- 纪念册已随静态站点提供。修改稿件后，在本站目录执行 python3 tools/ceremony-book.py 重新生成双语 PDF。脚本依赖 Node.js 24、PyMuPDF、FontTools、Noto CJK、Liberation。站点运行不依赖这些工具。
- [配乐影集](./index.html#gala/album) · [评审档案](./index.html#gala/dossier) · [答辞全文](./index.html#gala/speech) · [典礼音乐](./index.html#gala/music)
- 验证时检查五个新入口，切换中文与英文、查询年份与编号、查看公报、下载两种语言的 PDF、筛选新闻、打开原始证书，并测试直接打开深层链接。前两辑继续沿用下列地址片段。

## 2026 年度典礼视频与证书

- [典礼视频](./index.html#gala/film) 为一分钟的三维动画短片，带英语配音、管弦乐、观众掌声与中文字幕。film.js 管理播放器及章节。切换页面和关闭弹窗时会释放播放器。
- 静态成片位于 assets/ceremony.mp4，采用 H.264、AAC，分辨率 1280 × 720，24 帧每秒。封面与可选英文字幕分别为 assets/ceremony-poster.jpg 和 assets/ceremony.en.vtt。成片与旧版图集各自独立。
- [奖章与证书](./index.html#gala/medal) 提供 2026 年中英双语 PDF 和 PNG。原始证书仍可从 [2022 年公报](./index.html#gala/2022) 打开。运行 python3 tools/diploma.py 可从 records.js 重新排版本届证书，需要 Node.js 24、reportlab、PyMuPDF、fonttools、Noto Serif CJK 与 Liberation 字体。改动证书后需另行更新影片中的道具。
- 可直接链接到英文版 #gala/en/film 与 #gala/en/medal。静态托管时为 .mp4 和 .vtt 分别使用 video/mp4 和 text/vtt，并启用字节范围请求以支持跳转。

### 重新渲染

在仓库的 editions 目录执行下列命令。站点直接播放已发布的成片，重新渲染只在修改影片时需要。

```sh
python3 -B tools/diploma.py
python3 -B tools/remaster.py --frame 33 --output /tmp/proof.png
python3 -B tools/remaster.py --output /tmp/ceremony.mp4
```

- 渲染器另需支持 OpenMP 的 g++、带 libx264 和 libass 的 FFmpeg、Noto Sans CJK SC。电影中的角色、灯光、服饰、道具、摄影机和动作均在 tools/ceremony.cpp 中定义。中文台词、字幕时间与姓名条在 tools/titles.ass。
- 复用本站 MP4 的混音和 tools/dialogue.lip 中逐帧记录的说话幅度。单帧预览不叠加字幕。检查输出后再替换影片与封面。更换配音或讲话时长时需同步调整口型、字幕与章节。
- tools/song.py 将证书和典礼册所用的中文字体子集转成 TrueType 后嵌入 PDF，便于不同阅读器正确显示。字体授权信息见 assets/OFL.txt。

## 前两辑

| 体验 | 玩法 |
| --- | --- |
| [镜头以外](./index.html#cinema) | 一位零出镜的影后，三种剪辑结局 |
| [通往昨天的列车](./index.html#rail) | 买一张没有售票日期的车票 |
| [失物招领电台](./index.html#radio) | 调频辨声，拼出一段遗失的录音 |
| [未完成的肖像](./index.html#portrait) | 亲手修复画布，查找底下的字 |
| [鲸鱼借走了星期一](./index.html#whale) | 一本由你改写结局的图画书 |
| [世界最优秀女性奖](./index.html#bloom) | 拆开提名信，下载 2026 年证书，查看首届原件 |
| [封面人物](./index.html#cover) | 点击或左右滑动翻页，打开杂志编辑批注 |
| [家璐星座](./index.html#stars) | 点亮八颗星，保存私人星图 |
| [海风邮局](./index.html#post) | 拆开三个年份的信，在浏览器生成回信图片 |
| [偏心扭蛋社](./index.html#capsule) | 转动旋钮收集六种不重复的特权券，解锁隐藏款 |

## 消失的七分钟

第二辑的五个故事围绕四月一日 18:00 至 18:07 展开。到达结局后，点「失落片段」能翻阅已收集的线索。收集过片段后，版本菜单中也会出现「已收集的失落片段」，可以随时回看。点「第六幕」能读到本站的四字暗号。输入另一站的暗号，或单独集齐本站五个片段，都可以看到结尾。两个网站相互独立，不交换数据。收藏、片段与解锁状态均存放在当前浏览器。

「谁改了标题」引自 [2022 年 4 月 8 日的实际提交](https://github.com/zhoukaigo/thebestwoman/commit/0229d09682c434cadd423f5620e6bc6b31761af4)。其余情节、对白、身份和时间线均为虚构。

电影由静帧、字幕和配乐组成，点击入场才播放。电台默认静音，提供文字描述。声音为本项目生成并打包在 assets 目录。美术馆的模拟红外图和底稿属于虚构内容。

## 运行

在包含 index.html 的目录下执行 `python3 -m http.server 8080`，访问 [本地预览](http://localhost:8080/)。代码使用 ES 模块，需要通过 HTTP 或 HTTPS 访问。可独立部署在任意子路径，无构建步骤，无需安装 npm 依赖。

GitHub 分支把静态文件放在 `editions/`，试玩服务的静态输出目录名为 `dist/`。若日后将分支合并到默认分支并启用仓库根目录的 Pages 发布，访问 `/editions/` 即可。移动目录时保持素材和各模块的相对路径。

## 维护和验证

- `app.js` 中的数组顺序决定默认版及版本菜单。每五项为一组，组内调序可调整顺序，第一组的首项为默认版，保留其他版本的 id 可保持已有直达链接有效。
- `epilogue.js` 管理片段与第六幕，第二辑各版本的同名 JS 文件维护剧情，`second.css` 维护样式。`award.js` 管理典礼文案和档案。`core.js` 负责导航、对话框与浏览器本地图片生成。页面切换时会清理上一版的计时器、监听器或动画。
- 逐一打开上表链接，刷新并返回。检查键盘焦点、Esc 关闭、窄屏布局、收藏、复制链接及图片导出。检查手动与自动连星、明信片换行和扭蛋收集的持久化。
- 收藏、信件已读状态和扭蛋收集进度保存在浏览器本地。没有第三方统计、远程表单、支付或账户服务。回信只绘制到本地图片，不会发送。

## 内容和素材

新增情节、对白、信件和场景插图均为愚人节创作。2022 年证书沿用原项目的 certificate2022.png。新增场景图由 AI 生成，人物插画非本人照片。图标、动效与互动逻辑随站点提供。字体文件为 Noto Serif CJK SC、Cormorant Garamond 和 Caveat 的子集，许可见 assets 下的 OFL 文本。
