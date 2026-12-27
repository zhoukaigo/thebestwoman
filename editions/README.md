# THE BEST WOMAN · 消失的七分钟

[世界最优秀女性奖试玩站](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/) · [2022 年原站](https://thebestwoman.top/)

本目录为独立静态站点。原仓库根目录的首页、证书、二维码与 CNAME 保持原样。两辑共十个版本使用同一站点内的 URL 片段，链接可以直接打开，也支持浏览器返回。右上角可切换版本、收藏当前版本或复制链接。

| 体验 | 玩法 |
| --- | --- |
| [镜头以外](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#cinema) | 一位零出镜的影后，三种剪辑结局 |
| [通往昨天的列车](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#rail) | 买一张没有售票日期的车票 |
| [失物招领电台](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#radio) | 调频辨声，拼出一段遗失的录音 |
| [未完成的肖像](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#portrait) | 亲手修复画布，查找底下的字 |
| [鲸鱼借走了星期一](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#whale) | 一本由你改写结局的图画书 |
| [世界最优秀女性奖](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#bloom) | 拆开提名信，下载 2026 年证书，查看首届原件 |
| [封面人物](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#cover) | 点击或左右滑动翻页，打开杂志编辑批注 |
| [家璐星座](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#stars) | 点亮八颗星，保存私人星图 |
| [海风邮局](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#post) | 拆开三个年份的信，在浏览器生成回信图片 |
| [偏心扭蛋社](https://thebestwoman-bloom.ivory-goose-3067.chatgpt.site/#capsule) | 转动旋钮收集六种不重复的特权券，解锁隐藏款 |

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
