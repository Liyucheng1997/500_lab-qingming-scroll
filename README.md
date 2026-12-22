# 清明上河图

一幅用代码画成、能活过来、能走进去的《清明上河图》长卷。没有使用任何图片、模型或第三方库，房屋、舟车、人物、草木、声音全部由程序生成。

**在线观看：<https://liyucheng1997.github.io/500_lab-qingming-scroll/>**

![虹桥](docs/hongqiao.jpg)

| 入画 | 夜市 |
| --- | --- |
| ![入画](docs/ruhua.jpg) | ![夜市](docs/night.jpg) |

## 打开

直接打开上面的在线地址，或到 [Releases](https://github.com/Liyucheng1997/500_lab-qingming-scroll/releases/latest) 下载单个 HTML 文件，双击即可离线观看。建议用 Chrome 或 Edge。

## 操作

| 想做什么 | 怎么做 |
| --- | --- |
| 静 / 动切换 | 左下角开关，或空格键 |
| 移动画卷 | 拖动、方向键，或点底部缩略长卷 |
| 放大 | 点击画面、滚轮 |
| 退回全景 | Esc 或双击 |
| 看人物 | 放大后点任何一个人，共 814 人 |
| 走进画里 | “入画”，拖动环顾，W A S D 行走 |
| 其他 | 昼暮夜、晴雨雪、巡游、寻一人、声音、把整卷存成长图，H 键隐藏界面 |

画里藏着张择端本人，正在街边写生。

## 改代码

`index.html` 加 `js/` 是源码，改完运行 `node build.mjs` 重新生成单文件。

- `world.js` 地形、河道、虹桥位置　`city.js` 建筑与街市布局　`buildings.js` 房屋、桥、城楼
- `figures.js` 人物、牲畜、舟车　`sim.js` 所有人的行动　`content.js` 姓名、台词、景点文案
- `shaders.js` 勾线、设色、绢本、灯火、雨雪　`ui.js` 镜头与交互

这是依原作场景重新创作的版本，布局有取舍，不是原画的复制。
