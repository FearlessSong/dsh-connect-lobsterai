# dsh-connect-lobsterai

一个面向 DeepSeek Harness（DSH）的本地连接插件：把本机已登录的 **LobsterAI 桌面端**模型接入 DSH，并提供积分倍率、只读积分概览、逐模型设置、多账号与每日签到能力。

> 当前版本：`0.1.0`，面向 DSH `0.3.0-rc.3`。产品形态参考了 `dsh-connect-workbuddy`（倍率目录、逐模型开关、账号池、签到与胶囊读数），按“先做简单可用版本”的原则独立实现，没有引入 WorkBuddy 的 OAuth、设备参数、图片/视频生成或搜索桥接。

## 功能

- **接入本机登录的 LobsterAI 模型**：只读 LobsterAI 桌面端的 `lobsterai.sqlite` 登录态，向 DSH 注册供应商 `lobsterai`。模型请求走 LobsterAI 上游网关，真实消耗所选账号的积分。
- **每次刷新读取上游积分倍率**：启动时、手动点「刷新目录」时、以及每 15 分钟自动读取：
  - 公共定价目录 `/api/models/pricing-catalog`（每个模型的 `costMultiplier`）；
  - 当前账号的可用目录 `/api/models/available`（可用性、图片能力、推理档位）。
  两份目录合并后，积分倍率始终使用本次读到的值，旧倍率不残留；倍率只读，不能手动修改。
- **逐模型图片输入开关**：上游支持图片的模型可逐项开关；关闭后该模型按纯文本路由（图片被降级为文本占位），上游不支持图片的模型显示「上游不支持」。
- **逐模型默认推理强度**：仅对上游目录给出明确档位表的模型提供选择（如关闭/高/最大）；不选时跟随上游默认档位。DSH 请求未带推理档位时，插件按该模型设置补齐，并以 LobsterAI 的 `lobsterai_options.thinking.level` 发送。
- **逐模型启用开关与批量开关**：可在卡片里把不用的模型从 DSH 模型选择器隐藏（默认全部启用）；模型列表上方提供「全部启用 / 全部禁用」，一次切换目录内全部模型，只修改启用状态，保留各模型的图片输入与默认推理强度设置。
- **多账号切换与账号池自动换号**：
  - 本机登录项始终跟随 LobsterAI 当前账号；
  - 在 LobsterAI 桌面端切换账号后，再点「导入当前本机账号」，即可把另一个账号保存为本插件内的独立快照；重复导入同一账号只更新快照；
  - 可随时切换当前账号、把账号加入/移出账号池、开启/关闭自动换号；
  - 自动换号开启时，当前账号遇到额度不足、限流或登录失效（且令牌无法恢复）时，会切换到池内下一个可用账号并重试**尚未输出内容的本次请求**，同时把新账号设为当前账号；同一账号主体的重复快照不会互相兜底，冷却中、已移出账号池或需重新登录的账号会被跳过。
- **每日签到**：卡片读取当前活动的今日状态；未签到时显示「立即签到」，仅在用户点击后提交一次签到（带幂等键，重复提交按已签到处理）；已签到时只展示状态，不提供重复提交按钮。
- **只读积分概览**：卡片显示可用积分、套餐、积分构成与到期日；输入框里的胶囊显示 `LobsterAI 积分 <余额>`（仅当当前会话选中的供应商是 `lobsterai`），点击可打开只读积分概览浮层并手动刷新。积分数据默认 10 秒内存缓存，胶囊每 5 分钟刷新一次。

## 界面截图

均为实际运行中的插件界面，只截取插件相关区域；账号标识已脱敏处理。积分、模型与目录为截图时的实时读数，会随账号和上游目录变化。

### 设置页：积分构成与每日签到

![LobsterAI 设置页：可用积分、积分构成与每日签到](docs/screenshots/settings-credits-checkin.png)

### 设置页：账号池与自动换号

![LobsterAI 设置页：账号与自动换号、账号池开关与导入当前本机账号](docs/screenshots/settings-accounts.png)

### 设置页：模型目录、积分倍率与逐模型设置

![LobsterAI 设置页：模型目录与积分倍率、批量开关、逐模型图片输入与默认推理强度](docs/screenshots/settings-models.png)

### 输入框：积分胶囊与只读积分概览

当前会话选中 LobsterAI 模型时，输入框右侧显示 `LobsterAI 积分 <余额>` 胶囊；点击胶囊可展开只读积分概览。

![LobsterAI 输入框中的积分胶囊与当前模型](docs/screenshots/composer-credit-pill.png)

![点击积分胶囊后展开的只读积分概览：可用积分、积分构成与到期日](docs/screenshots/composer-credit-popover.png)

## 安装方式

### 前置条件

- 已安装 DeepSeek Harness，版本需满足 `^0.3.0-rc.3`（当前在 `desktop` profile 下使用）。
- 已在本机安装并登录 LobsterAI 桌面端；插件通过本机登录态连接 LobsterAI，不提供独立的账号登录页或 OAuth 流程。
- 当前主要面向 Windows；其它系统路径与桌面端实现尚未适配。

### 从 npm 安装（推荐）

在 DSH 插件管理器中添加包名 `dsh-connect-lobsterai`，或执行：

```sh
dsh plugin --profile desktop add dsh-connect-lobsterai
```

### 从 GitHub 源码安装

```sh
git clone https://github.com/brick0808/dsh-connect-lobsterai.git
cd dsh-connect-lobsterai
```

如需使用源码或本地开发版本，仓库已包含构建产物 `lib/index.js` 与 `lib/client.js`，普通安装**不需要**执行 `npm install` 或构建。随后任选一种方式安装到 DSH：

1. **插件管理器**：打开 DSH 的 **插件 → 添加本地插件**，选择克隆下来的 `dsh-connect-lobsterai` 目录。
2. **DSH CLI**（命令形式随 DSH 版本可能略有差异）：

   ```sh
   dsh plugin --profile desktop add link:/path/to/dsh-connect-lobsterai
   ```

安装完成后进入 **设置 → LobsterAI**，首次打开会自动读取本机登录、模型目录、积分和签到状态。模型选择器里会出现 `LobsterAI` 分组；选择任意模型后，输入框右侧会出现积分胶囊。

### 更新与卸载

- **更新**：在仓库目录执行 `git pull`，然后在插件管理器中重新启用插件或重启 DSH。若修改了 `src/` 等源码，先执行构建再重载：

  ```sh
  npm install
  npm run build
  ```

- **卸载**：在 DSH 插件管理器中停用或移除插件即可。账号快照保存在 `~/.dsh/data/dsh-connect-lobsterai/state.json`，如需一并清除本机保存的快照与配置，可在移除插件后手动删除该文件；不影响 LobsterAI 桌面端的登录状态。

## 使用说明

1. 打开并登录 LobsterAI 桌面端。
2. 打开 DSH **设置 → LobsterAI**，首次载入会自动读取本机登录、模型目录、积分和签到状态。
3. 点「导入当前本机账号」可以把当前账号保存为快照；随后在 LobsterAI 桌面端切到另一个账号并再次导入，就能在本插件里切换两个账号。**本机登录**项永远跟随 LobsterAI 实际当前账号。
4. 在模型目录里按需关闭「图片输入」、修改「默认推理强度」或取消「在模型选择器中显示」；改动立即保存并刷新 DSH 模型目录。列表上方的「全部启用 / 全部禁用」可一次切换全部模型；某状态已覆盖全部模型时对应按钮置灰，批量操作不会清掉图片输入与推理强度设置。
5. 如需自动换号，保持「启用账号池自动换号」开启，并在账号行勾选「加入账号池」。
6. 在 DSH 模型选择器选择 `LobsterAI` 的模型后开始对话；输入框右侧胶囊会显示当前账号可用积分读数。

## 目录与倍率的读取规则

- 公共定价目录是倍率的首选来源；缺失时才回退到账号可用目录里的 `costMultiplier`。
- 可用性、图片能力、推理档位优先取账号可用目录；公共定价目录仅作兜底。`yd-fast` / `yd-ultra` 等虚拟预设行不会进入 DSH 模型列表。
- 账号可用目录中没有的公共模型仍会出现在卡片中（标注「当前账号不可用」），但不会进入 DSH 模型选择器。
- 未检测到登录时：仍可读取公共定价目录来展示模型与倍率，但全部标记为不可用，模型选择器不列出 LobsterAI 模型。
- 刷新失败时保留上次成功目录（若本次两份目录都失败），并在卡片显示错误；部分失败时使用仍可用的那份目录并显示提示。

## 登录态、续期与安全边界

- **只读桌面端数据**：本机登录从 LobsterAI 的 `lobsterai.sqlite`（`kv.auth_tokens`、`kv.auth_user`）读取，使用只读 SQLite 连接，不写桌面端数据库、不切换桌面端账号。
- **本机登录续期归 LobsterAI**：对于本机登录项，以及与当前本机登录同一账号主体的已保存快照，插件**不会**调用 `/api/auth/refresh`，只重新读取桌面端刷新后的令牌；若令牌过期，会提示在 LobsterAI 桌面端刷新登录。这避免插件轮换刷新令牌导致桌面端登录态被挤掉。
- **其它账号快照**：与当前本机账号不同的已保存快照，在令牌临近过期或遇到 401 时会用其保存的刷新令牌尝试续期，仅更新插件自己的状态文件。若你在 LobsterAI 桌面端重新登录同一账号，建议重新导入快照以同步新令牌。
- **状态文件位置**：`$DSH_HOME/data/dsh-connect-lobsterai/state.json`，Windows 上通常是 `C:\Users\<你>\.dsh\data\dsh-connect-lobsterai\state.json`；权限设为仅当前用户可读写（`0600`）。文件包含账号快照的访问/刷新令牌；请勿分享或提交该文件。
- **卡片、胶囊与接口只读**：积分、签到状态、模型目录均只读；唯一会改变 LobsterAI 侧福利状态的动作是用户点击「立即签到」。账号切换只改变本插件当前使用哪个账号，不修改 LobsterAI 桌面端的登录。
- **路由鉴权**：插件只注册同源 HTTP 路由 `/plugins/dsh-connect-lobsterai/*`，沿用 DSH WebServer 默认的登录准入；不暴露账号密码、令牌或刷新令牌给浏览器，状态接口返回的是脱敏后的账号摘要。
- **不收集遥测**：插件不发送分析数据。
- **DNS 兼容**：为避免部分网络环境优先解析到不可达 IPv6 地址导致 `fetch` 超时，插件启动时调用 `dns.setDefaultResultOrder('ipv4first')`（只影响当前 DSH 进程）。如需关闭，设置环境变量 `DSH_CONNECT_LOBSTERAI_IPV4_FIRST=0`。上游地址默认 `https://lobsterai-server.youdao.com`，可用 `LOBSTERAI_SERVER_BASE_URL` 覆盖。

## 已知限制（0.1.0）

- 简单版本：没有独立的账号登录/OAuth 流程；新增账号依赖在 LobsterAI 桌面端切换后导入快照。
- 积分概览只显示当前账号；没有逐账号余额表、积分到期提醒弹窗或福利领取等扩展能力。
- 默认推理强度仅在上游目录给出明确档位表的模型上可选；其它模型不显示档位（不能猜档位，避免上游拒绝）。Kimi K3 按公开契约固定 `max` 并移除固定采样字段，未做工具多轮实测。
- 自动换号只对“尚未向下游输出内容”的失败重试；已经开始输出内容的流不会拼接第二个账号的回答。账号相关失败（额度/限流/认证）会设置冷却并触发换号；上下文超长、服务端 5xx 等非账号错误不换号。
- 未用真实图片附件做端到端对话验证；关闭图片输入后模型仅按纯文本路由。
- 签到活动按 LobsterAI 桌面端侧栏的每日签到活动（`desktop_sidebar` / `daily_check_in`）读取与提交；其它活动类型不展示。
- 仅适配当前 Windows 上的 LobsterAI 桌面端与本机数据库路径。
- 与所有复用非公开客户端登录态的插件一样，LobsterAI 上游接口变更可能导致插件需要跟随调整；请自行评估账号使用风险。

## 项目结构

- `src/index.js`：Cordis 入口，注册 `lobsterai` LLM 适配器、可配置供应商目录、HTTP 路由与自动刷新；
- `src/runtime.js`：账号同步/切换、账号池、目录刷新、积分签到、模型设置与持久化逻辑；
- `src/adapter.js`：`PiAiAdapter` 子类，按模型默认强度、账号固定与失败换号、逐模型列表过滤；
- `src/api.js` / `src/local-login.js`：LobsterAI HTTP 接口与只读 SQLite 登录读取；
- `src/client/`：设置卡片、批量开关、输入框积分胶囊与概览浮层，样式仅使用 DSH 主题令牌；
- `lib/`：已构建的 Host 与 Client 产物，由 DSH 运行时加载；
- `docs/screenshots/`：README 使用的插件界面截图；
- `locale/`、`icon.svg`、`cordis.patch.yml`：插件元数据、图标与启用补丁；
- `scripts/build.mjs`：esbuild 构建脚本。

客户端产物 `lib/client.js` 使用 `window.__ModuleLoader__.load` 包装，`react`、`react/jsx-runtime`、`react-dom` 保持外部依赖；主机产物把 DSH 与 pi-ai 包保持为外部依赖，由 DSH 运行时提供。

## 本地开发

```sh
npm install
npm run build     # esbuild 生成 lib/index.js 与 lib/client.js
```

修改 `src/` 后重新构建，再在 DSH 中重载插件即可生效。

## 授权

本项目以 [MIT License](LICENSE) 开源。LobsterAI 名称及原始图标的相关权利归其权利人所有；本项目为第三方本地连接插件，与 LobsterAI 官方无关。
