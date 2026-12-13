# 许鹏程 · Pengcheng Xu

[个人主页](https://znsngk.github.io/) · [成果展示](https://znsngk.github.io/works.html) · [FDSR](https://znsngk.github.io/works/fdsr/) · [NebulaGrid](https://znsngk.github.io/works/nebulagrid/) · [AutoRunner](https://znsngk.github.io/works/autorunner/) · [Inside CNN](https://znsngk.github.io/works/cnn/)

中英文个人主页使用 HTML、CSS 和 JavaScript。首页和成果展示用 WebGL 2 绘制星云，FDSR 和 NebulaGrid 专题按需加载 Three.js。发布内容全部位于 [docs](docs/) 中，无需安装 npm 依赖或执行构建步骤。页面不调用外部翻译、统计或字体服务。

## 本地预览

在项目根目录执行以下命令。若预览服务已启动，直接打开链接即可。

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory docs
```

- [个人主页](http://127.0.0.1:8765/)
- [科研成果](http://127.0.0.1:8765/#research)
- [研究论文](http://127.0.0.1:8765/#papers)
- [授权发明专利](http://127.0.0.1:8765/#patents)
- [科研项目](http://127.0.0.1:8765/#grants)
- [荣誉与资质](http://127.0.0.1:8765/#honors)
- [工程实践](http://127.0.0.1:8765/#engineering)
- [成果展示](http://127.0.0.1:8765/works.html)
- [FDSR 专题](http://127.0.0.1:8765/works/fdsr/index.html)
- [NebulaGrid 专题](http://127.0.0.1:8765/works/nebulagrid/index.html)
- [AutoRunner 专题](http://127.0.0.1:8765/works/autorunner/index.html)
- [Inside CNN 交互教程](http://127.0.0.1:8765/works/cnn/index.html)

在运行命令的终端中按 `Ctrl+C` 停止服务。若端口被其他程序占用，可把命令和链接中的 `8765` 一起更换。推荐在浏览器中通过 HTTP 访问。双击 HTML 文件时，浏览器可能限制模块加载和剪贴板操作，部分专题会使用静态插图。

## 发布到 GitHub Pages

1. 本站使用 [ZnsNgk/ZnsNgk.github.io](https://github.com/ZnsNgk/ZnsNgk.github.io) 仓库，访问地址为 [https://znsngk.github.io/](https://znsngk.github.io/)。
2. Pages 从 `main` 分支的根目录发布。`.nojekyll` 保留静态文件，根目录的 `index.html`、`works.html`、`assets`、`data` 和 `works` 是指向 `docs/` 内同名内容的相对符号链接。日常维护只需编辑 `docs/`。在不支持符号链接的系统上也可按上面的命令预览 `docs/`。
3. 检查改动，确保没有包含原始简历、压缩包、临时截图、日志或下载缓存。将改动推送到 `main` 后，在 [Actions](https://github.com/ZnsNgk/ZnsNgk.github.io/actions) 查看 Pages 部署进度。
4. 部署完成后，打开个人主页，检查中英文切换、手机菜单、专题入口和图片加载。

## 更新内容

| 文件 | 维护内容 |
| --- | --- |
| [index.html](docs/index.html) | 姓名、学校、身份、关于我和教育经历。首屏中文写在元素中，英文写在对应的 `data-en` 属性中 |
| [profile.js](docs/data/profile.js) | 研究方向、论文、授权发明专利、科研项目、工程项目、技能和荣誉 |
| [copy.js](docs/data/copy.js) | 导航、页面标题、按钮和状态提示 |
| [works.js](docs/data/works.js) | 专题顺序、封面和双语说明 |
| [app.js](docs/assets/app.js) | 页面结构、联系方式、导航、语言切换及复制逻辑 |
| [home.css](docs/assets/home.css) | 个人资料栏、教育时间轴、研究与工程卡片、手机排版 |
| [style.css](docs/assets/style.css) | 共享样式、成果页、导航和减少动效模式 |
| [nebula.js](docs/assets/nebula.js) | 三维粒子、神经网络连线、轨道和动效控制 |

- 同步维护 `zh` 和 `en` 两组内容。只收录已发表论文和可以公开的项目。
- 在 `profile.js` 顶部的 `papers` 数组中，每篇论文只添加一次。设置 `featured: true` 可将代表作置顶，其余按正式刊期的 `year`、`month` 从新到旧排列。中英文共用的字段放在外层，译名、作者身份和简介分别放在 `zh` 和 `en` 中。
- 论文、专利和项目的数量由各自的数组长度计算。卡片上方展示题名，下方展示年份、来源和其他信息。论文月份只用于排序，`issue` 保留卷期和页码供维护时查阅。`doi` 填标识符，`code` 填公开代码地址，`project` 填相对首页的专题路径。
- `casZone` 填中科院期刊分区数字，`ranking` 填 CCF 评级。未确认或不适用的字段留空。TIP 的分区参考[发表当年的高校说明](https://sai.jxnu.edu.cn/2024/0110/c12832a281326/page.htm)，TIP 和 ICME 的 CCF 等级见[计算机图形学与多媒体目录](https://www.ccf.org.cn/Academic_Evaluation/CGAndMT/)。
- 在 `patents` 中按授权公告填写公告号 `number`、授权公告日 `granted`（YYYY-MM-DD）、专利权人 `holder` 和发明人 `inventors`。按中文署名顺序录入全部发明人，并在 `inventorNames` 中补齐英文姓名。主页自动按授权公告日倒序排列并计算许鹏程的发明人排名。公告链接默认指向 Google Patents 中文记录，`sourceLang` 可指定英文记录。若公告引用了已收录的论文，可将 `citedPaper` 设为该论文的 `id`。
- 科研项目按 `grants` 数组的顺序展示。中英文共用项目号 `number` 和起始年份 `start`，在研项目省略 `end`，结项后填入结束年份。在 `zh` 和 `en` 中维护题名、项目类别、本人角色和可选的简介。
- 荣誉与资质在 `honors` 数组中按时间倒序维护。每项共用一个 `year` 年份或时间段，`zh` 和 `en` 中分别填写标题和说明。
- 首次访问时，中文浏览器显示中文，其余显示英文。手动选择记录在本站 `localStorage` 的 `px.language` 中，值为 `zh` 或 `en`。浏览器拒绝保存时仍可以在当前页切换。
- 头像文件为 `docs/assets/avatar.jpg`。原始简历保留在发布目录之外，根目录的 PDF 和 `.preview/` 已列入 Git 忽略规则。
- 首页简介和教育经历、成果页前四张卡片在外部脚本下载前即可阅读或点击。联系方式变化时，同步更新 `index.html` 的快速链接和 `app.js` 的联系方式。

## FDSR 成果展示

访问「成果展示」打开 FDSR。专题目录为 [docs/works/fdsr/](docs/works/fdsr/)。脚本、字体、图片和 Three.js 均随站点发布，无需模型服务。建议通过上面的本地预览地址打开。直接打开 HTML 文件时使用静态资源与 CSS 图层，浏览器限制像素读取时用条纹讲解分频。

| 文件 | 维护内容 |
| --- | --- |
| `index.html`、`fdsr.js`、`fdsr.css` | 章节、导航、双语文案、图像对比和分频示意 |
| `scene.js` | 首屏图层、镜头运动与结尾星云 |
| `network.js`、`network.css` | 网络流程与五个交互模块 |
| `lab.js`、`lab.css` | 逐步重建图、频谱和播放器 |
| `research.js`、`research.css` | 表 I–X、收敛与扰动曲线、交互图表 |

素材与技术依据来自 [IEEE TIP 论文](https://doi.org/10.1109/TIP.2024.3368960) 和 [官方实现](https://github.com/ZnsNgk/FDSR)。首页图层是原理演示，建筑与漫画的局部对照来自图 7、8 的原始实验素材。建筑全图比较使用公共区域，局部比较按高清参考图对齐。漫画只收录文字局部。模型采用 32 个频段，由高到低重建，注意力顺序采用正式模型的 `h2l` 配置。

首屏图层使用 `assets/urban-preview.webp`。进入对比和分频章节时加载原图 `assets/urban-fdsr.webp`，实验素材需保留原始精度。

`assets/steps/` 包含图 11 的 32 个重建步骤，每步 4 张近无损 WebP，展示两种训练方式的空间域图像和频谱。图片为 250 × 362 像素，发布时请保留整个目录。更新图片时从原始 PNG 转码，使用 Sharp 的 `webp({ nearLossless: true, quality: 60, effort: 5 })`。本批图片经逐像素校验，RGB 各通道与原图的最大差值为 2（满值 255）。各图独立归一化，不能直接叠加。

FDSR 专题在页面加载完成后利用浏览器空闲时间，先准备默认第 28 步，再以低优先级按播放顺序逐组预取其余图片（整套约 15.34 MB）。切换步骤会优先请求当前四张图。页面转入后台后暂停后续预取，恢复可见时继续。浏览器报告省流量模式或 2G 网络时，关闭整套预取，按阅读与播放进度加载。

图 10、12 的图表数值根据原始矢量图坐标估读，页面内已注明。

## NebulaGrid 产品展示

[NebulaGrid 专题](docs/works/nebulagrid/index.html) 从首页「工程实践」和「成果展示」均可进入。桌面端滚动可从 3D 算力节点进入控制台，继续滚动可查看任务的四个阶段。点击步骤可直接跳转。手机、小高度窗口和减少动效模式通过按钮切换步骤。所有界面均为本地演示，使用虚构数据，不连接实际管理系统。

- `nebulagrid.js` 和 `nebulagrid.css` 管理导航、章节、工作空间、动效及双语文案。首屏按显示尺寸选择 `cluster-840.webp`、`cluster-1024.webp` 或 `cluster.webp`。`scene.js` 在插图显示后加载 Three.js，缺少 WebGL 2、直接打开 HTML 或启用减少动效时保留插图。
- `console.js` 和 `console.css` 负责资源总览与任务演示。`insights.js` 和 `insights.css` 负责节点共享范围、近 7/30/90 天的用量图和日期选择。各组件内的中英文、虚构数据和演示图示需同步维护。
- 画廊封面与收尾分别使用 `cover.webp` 和 `lab.webp`。发布时保留专题目录和站点公共资源。功能依据为 [项目仓库](https://github.com/ZnsNgk/NebulaGrid) 及其中的[管理员手册](https://github.com/ZnsNgk/NebulaGrid/blob/main/guides/admin_manual.md)，实际安装见[部署教程](https://github.com/ZnsNgk/NebulaGrid/blob/main/docs/NebulaGrid_3.0_Full_Deployment_Tutorial.md)。

## AutoRunner 产品展示

[AutoRunner 专题](docs/works/autorunner/index.html) 从首页「工程实践」和「成果展示」均可进入。页面根据[项目说明](https://github.com/ZnsNgk/AutoRunner#readme)演示单机实验调度，使用浏览器内的模拟数据，不会连接服务器或执行命令。

- 拖动时间轴或播放一夜的训练，观察三组单卡实验依次运行。双卡示例允许切换任务 02 的型号要求，模拟前一个任务释放显卡。滚动到终端面板后，可点击选项或按 B、L、E 切换预览。
- `index.html`、`autorunner.css` 和 `autorunner.js` 管理文案、布局和交互，`ridges.js` 绘制时间轴背景。首屏、收尾和画廊封面使用专题目录内的 `terminal`、`dawn` 和 `cover` 系列 WebP。首页插画为 [autorunner.svg](docs/assets/autorunner.svg)。

## Inside CNN 交互教程

[Inside CNN](docs/works/cnn/index.html) 将 [CNN_Course](https://github.com/ZnsNgk/CNN_Course) 和 [CNN_Cats_vs_Dogs_Course](https://github.com/ZnsNgk/CNN_Cats_vs_Dogs_Course) 放在同一专题。两课都可直接打开 HTML 体验。发布时保留整个 `docs/works/cnn/` 和公共资源目录，无需推理服务器。页尾的知乎文章链接取自两个仓库的 README。

- `scene.js` 绘制首屏网络示意图。`cnn.js` 管理导航、语言和动效，静态双语文案在 `index.html` 中，实验的动态文案在各自的脚本中。`practice.js` 提供两组练习。
- 第一课的 `weights.js` 包含按教程 LeNet 结构重新训练的模型和十张 [MNIST](https://www.tensorflow.org/datasets/catalog/mnist) 样本。训练使用 60,000 张图像，共 14 轮。各输出通道分别量化到 8 位，`digits.js` 在浏览器中执行前向计算。发布版在 10,000 张标准测试图上识别正确 9,937 张。自由书写的效果受笔迹和预处理影响。
- `handwriting.js` 将手写内容缩放并按重心居中，仅在本地处理。`kernel.js` 读取同一份 28 × 28 输入，支持编辑 3 × 3 教学核，或选择模型第一层的六个 5 × 5 卷积核。切换教学核、ReLU 和池化方式只影响实验台。
- 第二课的 `pets.js` 在读者接近实验或直接跳转时加载 `pets/data.js`，使用六张 CC0 照片和预先计算的特征图、类别激活图和残差实验分数。演示采用 torchvision 的 ImageNet 预训练 ResNet-34。教程版额外执行一次下采样，并以两个类别为输出。页面中的猫狗相对分数仅在选定的猫狗类别内归一化。具体计算和来源见[数据说明](docs/works/cnn/pets/credits.txt)。

## 添加独立成果专题

当前 `window.works` 按顺序收录 FDSR、NebulaGrid、AutoRunner 和 Inside CNN。正好四个专题时，宽屏每行 4 张，中屏 2 张，手机 1 张。其他数量沿用桌面端 3 列布局。需要在首页工程卡片中加入「查看专题」时，在 `profile.js` 对应项目的中英文条目中填写可选的 `work` 字段，值与专题的 `slug` 相同。`url` 继续指向 GitHub，`icon` 选择 `app.js` 中的图标。首页横幅的插图在 `home.css` 中按 `data-work` 指定。

1. 选择简短的项目标识，用小写英文字母、数字和连字符组成。创建 `docs/works/<项目标识>/index.html`，将该专题的素材放在同目录下。
2. 在专题页中读取 `px.language` 以保持语言一致，使用 `../../works.html` 返回成果页。不同专题可使用各自的布局和互动方式。
3. 在 `docs/data/works.js` 的数组里加入以下结构的记录，替换所有尖括号中的内容。封面路径相对于 `docs/works.html`，建议采用约 2.3∶1 的横幅。页面会根据 `slug` 自动链接到对应专题。
4. 如果前四个专题有变化，同步更新 `docs/works.html` 中 `#gallery` 的链接、封面和简称。封面 `src` 与上面的 `cover` 一致，`srcset` 使用宽 560 和 880 像素的 WebP 缩略图。替换原图时同步生成这两个尺寸，或移除该卡片的 `srcset`。这样在脚本加载前就能打开专题。脚本加载后会按数组补齐双语文案和其余卡片。

```js
window.works = [
  {
    slug: "<项目标识>",
    cover: "works/<项目标识>/cover.webp",
    zh: { title: "<中文标题>", description: "<中文简介>" },
    en: { title: "<English title>", description: "<English summary>" }
  }
];
```

## 资源与兼容性

首页左侧是个人资料栏，右侧展示简介、教育时间轴、研究方向、论文与工程项目。顶部导航固定显示，窄屏下可点右上角菜单展开。手机竖屏时资料区移到正文上方，时间轴和卡片根据正文可用宽度自动改成单栏。

首页与成果页先显示静态星云，在页面加载完成且星云进入视口后才初始化动画。浏览器报告省流量模式或 2G 网络时，默认暂停，可点播放按钮启动。星云离开视口或页面进入后台时会暂停渲染。缺少 WebGL 2 或系统偏好减少动态效果时，显示同一场景的本地静态图。邮件复制需使用浏览器支持的安全上下文，受限时会选中邮箱地址，方便手动复制。

- Three.js 0.160.1，使用 [MIT 许可证](docs/assets/vendor/three-LICENSE.txt)。
- Space Grotesk 可变字体，使用 [SIL Open Font License](docs/assets/vendor/space-grotesk-LICENSE.txt)。中文使用系统字体。
