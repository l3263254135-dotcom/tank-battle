# 坦克大战 (Tank Battle)

一个经典街机风格的浏览器端坦克大战游戏，使用纯 HTML/CSS/JavaScript 与原生 ES Modules 实现，无需构建工具。

## 在线试玩

GitHub Pages 发布后访问：

https://l3263254135-dotcom.github.io/tank-battle/

## 玩法

- **⬆⬇⬅➡** 或 **WASD** 移动坦克
- **空格键** 发射子弹
- **P** 或页面按钮暂停/继续
- **Enter** 在开始页快速开始
- 移动端支持触屏操作：点按瞄准并射击，拖动控制移动方向

## 游戏特性

- 🎮 经典俯视角坦克射击玩法
- 🧱 可破坏砖墙与不可破坏钢铁墙
- 🌊 水域不可通行，森林可通行并提供视觉掩护
- 🤖 多级 AI 敌人，会追击和射击
- 💎 三种道具：加速、速射、护盾
- 📈 多关卡难度递增，每 3 关奖励 1 条生命
- 💥 子弹碰撞、爆炸粒子、火花与屏幕震动效果
- 🏆 本地最高分保存
- 📱 响应式画布与触屏基础操作

## 地图元素

| 元素 | 说明 |
| --- | --- |
| 砖墙 | 可被子弹摧毁 |
| 钢铁 | 不可摧毁 |
| 水域 | 不可通行 |
| 森林 | 可通过，但会遮挡视线 |

## 道具

| 道具 | 图标 | 效果 |
| --- | --- | --- |
| 加速 | ⚡ | 移动速度提升，持续约 10 秒 |
| 速射 | 🔥 | 射速提升，持续约 8 秒 |
| 护盾 | 🛡 | 短时间无敌 |

## 本地运行

由于项目使用原生 ES Modules，请通过静态服务器运行，不推荐直接双击 `index.html`：

```bash
python3 -m http.server 8000
```

然后打开：

```text
http://localhost:8000
```

## 项目结构

```text
.
├── index.html       # DOM 骨架与模块入口
├── styles.css       # 页面、HUD 与弹层样式
└── src/
    ├── main.js      # 启动入口
    ├── game.js      # 游戏状态、主循环、关卡逻辑
    ├── entities.js  # Tank / Bullet 实体
    ├── map.js       # 地图生成与瓦片操作
    ├── renderer.js  # Canvas 渲染
    ├── input.js     # 键盘与触屏输入
    ├── particles.js # 粒子效果
    ├── geometry.js  # 坐标辅助函数
    ├── directions.js
    └── config.js
```

## 技术栈

- HTML5 Canvas
- 原生 JavaScript (ES Modules)
- CSS3
- 无外部依赖
