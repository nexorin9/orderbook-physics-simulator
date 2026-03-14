// Web UI Interface - 主用户界面布局
// Web UI Interface - Main user interface layout
/**
 * 默认配置
 */
export const DEFAULT_INTERFACE_CONFIG = {
    defaultSymbols: ['AAPL', 'TSLA', 'BTC', 'GOOGL', 'MSFT'],
    defaultTimeRanges: ['1D', '5D', '1M'],
};
/**
 * UI 界面控制器类
 */
export class UIInterface {
    constructor(config = {}) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "container", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "statusPanel", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // DOM 元素引用
        Object.defineProperty(this, "symbolInput", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "timeRangeSelect", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "dataModeSwitch", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // Note: The following properties were intended for status display but are now
        // queried directly from the DOM in updateStatus() and loadOrderBook()
        // Reserved for potential future features (direct DOM reference optimization)
        // Demo 模式回调
        Object.defineProperty(this, "onDemoModeLoad", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.config = { ...DEFAULT_INTERFACE_CONFIG, ...config };
    }
    /**
     * 设置 Demo 模式加载回调
     *
     * @param callback - 回调函数，当 Demo 模式切换时调用
     */
    setDemoModeCallback(callback) {
        this.onDemoModeLoad = callback;
    }
    /**
     * 初始化 UI 界面
     *
     * @param container - 主容器元素
     */
    init(container) {
        this.container = container;
        this.createLayout();
        this.bindEvents();
        this.updateStatus({
            spread: 0,
            totalVolume: 0,
            particleCount: 0,
        });
    }
    /**
     * 创建主布局
     */
    createLayout() {
        if (!this.container)
            return;
        // 清空容器
        this.container.innerHTML = '';
        // 创建主内容区域
        const mainContent = document.createElement('div');
        mainContent.className = 'main-content';
        // 创建数据选择器面板
        const dataSelectorPanel = this.createDataSelectorPanel();
        mainContent.appendChild(dataSelectorPanel);
        // 创建状态面板
        this.statusPanel = this.createStatusPanel();
        mainContent.appendChild(this.statusPanel);
        // 添加到容器
        this.container.appendChild(mainContent);
    }
    /**
     * 创建数据选择器面板
     */
    createDataSelectorPanel() {
        const panel = document.createElement('div');
        panel.className = 'data-selector-panel';
        // 标题
        const title = document.createElement('h2');
        title.textContent = 'Orderbook Physics Simulator';
        panel.appendChild(title);
        // 描述
        const description = document.createElement('p');
        description.className = 'description';
        description.textContent = '将高频交易订单簿数据转化为粒子物理模拟系统，通过 WebGL 可视化市场微观结构';
        panel.appendChild(description);
        // 数据源选择区域
        const dataSourceContainer = document.createElement('div');
        dataSourceContainer.className = 'data-source-container';
        // 股票代码输入框
        const symbolInputContainer = document.createElement('div');
        symbolInputContainer.className = 'input-group';
        const symbolLabel = document.createElement('label');
        symbolLabel.htmlFor = 'symbol-input';
        symbolLabel.textContent = 'Stock Symbol';
        symbolLabel.className = 'input-label';
        this.symbolInput = document.createElement('input');
        this.symbolInput.id = 'symbol-input';
        this.symbolInput.type = 'text';
        this.symbolInput.placeholder = 'Enter stock symbol (e.g., AAPL, TSLA, BTC)';
        this.symbolInput.className = 'symbol-input';
        this.symbolInput.value = 'AAPL';
        // 下拉建议列表
        const suggestionList = document.createElement('ul');
        suggestionList.className = 'suggestion-list';
        suggestionList.id = 'symbol-suggestions';
        symbolInputContainer.appendChild(symbolLabel);
        symbolInputContainer.appendChild(this.symbolInput);
        symbolInputContainer.appendChild(suggestionList);
        dataSourceContainer.appendChild(symbolInputContainer);
        // 时间范围选择器
        const timeRangeContainer = document.createElement('div');
        timeRangeContainer.className = 'input-group';
        const timeRangeLabel = document.createElement('label');
        timeRangeLabel.htmlFor = 'time-range-select';
        timeRangeLabel.textContent = 'Time Range';
        timeRangeLabel.className = 'input-label';
        this.timeRangeSelect = document.createElement('select');
        this.timeRangeSelect.id = 'time-range-select';
        this.timeRangeSelect.className = 'time-range-select';
        // 添加时间范围选项
        const timeRanges = this.config.defaultTimeRanges || DEFAULT_INTERFACE_CONFIG.defaultTimeRanges;
        if (timeRanges) {
            timeRanges.forEach(range => {
                const option = document.createElement('option');
                option.value = range.toLowerCase();
                option.textContent = range.toUpperCase();
                if (this.timeRangeSelect) {
                    this.timeRangeSelect.appendChild(option);
                }
            });
        }
        timeRangeContainer.appendChild(timeRangeLabel);
        timeRangeContainer.appendChild(this.timeRangeSelect);
        dataSourceContainer.appendChild(timeRangeContainer);
        panel.appendChild(dataSourceContainer);
        // 模拟模式切换开关
        const modeSwitchContainer = document.createElement('div');
        modeSwitchContainer.className = 'mode-switch-container';
        const modeLabel = document.createElement('label');
        modeLabel.textContent = 'Simulation Mode';
        modeLabel.className = 'mode-label';
        const switchWrapper = document.createElement('div');
        switchWrapper.className = 'switch-wrapper';
        this.dataModeSwitch = document.createElement('div');
        this.dataModeSwitch.className = 'data-mode-switch';
        // 创建三个模式的单选按钮
        const modes = [
            { value: 'live', label: 'Live', description: 'Real-time data from API' },
            { value: 'history', label: 'History', description: 'Historical data analysis' },
            { value: 'demo', label: 'Demo', description: 'Sample data (no API key)' },
        ];
        modes.forEach((mode) => {
            const radioContainer = document.createElement('div');
            radioContainer.className = 'radio-option';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.id = `mode-${mode.value}`;
            radio.name = 'sim-mode';
            radio.value = mode.value;
            const label = document.createElement('label');
            label.htmlFor = `mode-${mode.value}`;
            label.className = 'mode-option-label';
            label.textContent = mode.label;
            const desc = document.createElement('span');
            desc.className = 'mode-description';
            desc.textContent = mode.description;
            radioContainer.appendChild(radio);
            radioContainer.appendChild(label);
            radioContainer.appendChild(desc);
            if (this.dataModeSwitch) {
                this.dataModeSwitch.appendChild(radioContainer);
            }
        });
        // 默认选中 demo 模式
        const demoRadio = this.dataModeSwitch.querySelector('input[value="demo"]');
        if (demoRadio) {
            demoRadio.checked = true;
        }
        modeSwitchContainer.appendChild(modeLabel);
        modeSwitchContainer.appendChild(switchWrapper);
        switchWrapper.appendChild(this.dataModeSwitch);
        panel.appendChild(modeSwitchContainer);
        return panel;
    }
    /**
     * 创建状态面板
     */
    createStatusPanel() {
        const panel = document.createElement('div');
        panel.className = 'status-panel';
        const title = document.createElement('h3');
        title.textContent = 'Market Status';
        panel.appendChild(title);
        const statsContainer = document.createElement('div');
        statsContainer.className = 'stats-container';
        // 价差显示
        const spreadItem = document.createElement('div');
        spreadItem.className = 'stat-item';
        spreadItem.innerHTML = `
      <span class="stat-label">Spread</span>
      <span id="status-spread" class="stat-value">0.00</span>
      <span class="stat-unit">points</span>
    `;
        // 总成交量显示
        const volumeItem = document.createElement('div');
        volumeItem.className = 'stat-item';
        volumeItem.innerHTML = `
      <span class="stat-label">Total Volume</span>
      <span id="status-volume" class="stat-value">0</span>
      <span class="stat-unit">shares</span>
    `;
        // 粒子数量显示
        const particleItem = document.createElement('div');
        particleItem.className = 'stat-item';
        particleItem.innerHTML = `
      <span class="stat-label">Particles</span>
      <span id="status-particles" class="stat-value">0</span>
      <span class="stat-unit">particles</span>
    `;
        statsContainer.appendChild(spreadItem);
        statsContainer.appendChild(volumeItem);
        statsContainer.appendChild(particleItem);
        panel.appendChild(statsContainer);
        return panel;
    }
    /**
     * 绑定事件处理
     */
    bindEvents() {
        // 股票代码输入框事件
        if (this.symbolInput) {
            this.symbolInput.addEventListener('input', (e) => {
                const value = e.target.value.toUpperCase();
                this.updateSymbolSuggestions(value);
            });
            this.symbolInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && this.symbolInput) {
                    const symbol = this.symbolInput.value.trim().toUpperCase();
                    if (symbol.length > 0) {
                        this.emitSymbolChange(symbol);
                    }
                }
            });
        }
        // 时间范围选择器事件
        if (this.timeRangeSelect) {
            this.timeRangeSelect.addEventListener('change', (e) => {
                const value = e.target.value;
                this.emitTimeRangeChange(value);
            });
        }
        // 模拟模式切换事件
        if (this.dataModeSwitch) {
            this.dataModeSwitch.addEventListener('change', (e) => {
                const target = e.target;
                if (target.name === 'sim-mode') {
                    const mode = target.value;
                    this.emitModeChange(mode);
                    // 如果切换到 Demo 模式，自动加载示例数据
                    if (mode === 'demo' && this.onDemoModeLoad) {
                        const symbol = this.symbolInput?.value.trim().toUpperCase() || 'AAPL';
                        this.onDemoModeLoad(symbol);
                    }
                }
            });
        }
    }
    /**
     * 更新股票代码建议列表
     *
     * @param value - 输入的股票代码
     */
    updateSymbolSuggestions(value) {
        const suggestionsList = document.getElementById('symbol-suggestions');
        if (!suggestionsList)
            return;
        // 清空现有建议
        suggestionsList.innerHTML = '';
        const symbols = this.config.defaultSymbols || DEFAULT_INTERFACE_CONFIG.defaultSymbols;
        if (symbols) {
            const filteredSymbols = symbols.filter(symbol => symbol.includes(value));
            if (filteredSymbols.length > 0) {
                filteredSymbols.forEach(symbol => {
                    const li = document.createElement('li');
                    li.className = 'suggestion-item';
                    li.textContent = symbol;
                    li.addEventListener('click', () => {
                        if (this.symbolInput) {
                            this.symbolInput.value = symbol;
                            this.updateSymbolSuggestions('');
                            this.emitSymbolChange(symbol);
                        }
                    });
                    suggestionsList.appendChild(li);
                });
            }
            else if (value.length > 0) {
                // 添加创建新符号的提示
                const li = document.createElement('li');
                li.className = 'suggestion-item';
                li.textContent = `Use ${value} as new symbol`;
                li.addEventListener('click', () => {
                    if (this.symbolInput) {
                        this.emitSymbolChange(value);
                    }
                });
                suggestionsList.appendChild(li);
            }
        }
    }
    /**
     * 更新状态面板
     *
     * @param data - 状态数据
     */
    updateStatus(data) {
        if (!this.statusPanel)
            return;
        const spreadDisplay = this.statusPanel.querySelector('#status-spread');
        const volumeDisplay = this.statusPanel.querySelector('#status-volume');
        const particleCountDisplay = this.statusPanel.querySelector('#status-particles');
        if (spreadDisplay) {
            spreadDisplay.textContent = data.spread.toFixed(2);
        }
        if (volumeDisplay) {
            volumeDisplay.textContent = data.totalVolume.toLocaleString();
        }
        if (particleCountDisplay) {
            particleCountDisplay.textContent = data.particleCount.toString();
        }
    }
    /**
     * 获取当前选择的股票代码
     */
    getSymbol() {
        return this.symbolInput?.value.trim().toUpperCase() || 'AAPL';
    }
    /**
     * 获取当前选择的时间范围
     */
    getTimeRange() {
        return this.timeRangeSelect?.value || '1d';
    }
    /**
     * 获取当前模拟模式
     */
    getSimulationMode() {
        const checked = this.dataModeSwitch?.querySelector('input:checked');
        if (checked && checked.value && ['live', 'history', 'demo'].includes(checked.value)) {
            return checked.value;
        }
        return 'demo';
    }
    /**
     * 设置股票代码
     *
     * @param symbol - 股票代码
     */
    setSymbol(symbol) {
        if (this.symbolInput) {
            this.symbolInput.value = symbol.toUpperCase();
        }
    }
    /**
     * 设置时间范围
     *
     * @param range - 时间范围 (1d, 5d, 1m)
     */
    setTimeRange(range) {
        if (this.timeRangeSelect) {
            this.timeRangeSelect.value = range.toLowerCase();
        }
    }
    /**
     * 设置模拟模式
     *
     * @param mode - 模式 (live, history, demo)
     */
    setSimulationMode(mode) {
        if (this.dataModeSwitch) {
            const radio = this.dataModeSwitch.querySelector(`input[value="${mode}"]`);
            if (radio) {
                radio.checked = true;
            }
        }
    }
    /**
     * 加载订单簿数据
     *
     * @param converted - 转换后的订单簿数据
     */
    loadOrderBook(converted) {
        if (!this.statusPanel)
            return;
        const spreadDisplay = this.statusPanel.querySelector('#status-spread');
        const volumeDisplay = this.statusPanel.querySelector('#status-volume');
        if (spreadDisplay && converted.spread !== undefined) {
            spreadDisplay.textContent = converted.spread.toFixed(2);
        }
        if (volumeDisplay) {
            const totalVolume = converted.bidParticles.reduce((sum, entry) => sum + entry.entry.quantity, 0) +
                converted.askParticles.reduce((sum, entry) => sum + entry.entry.quantity, 0);
            volumeDisplay.textContent = totalVolume.toLocaleString();
        }
    }
    /**
     * 销毁界面
     */
    destroy() {
        // 清理事件监听器
        if (this.symbolInput) {
            this.symbolInput.removeEventListener('input', () => { });
            this.symbolInput.removeEventListener('keydown', () => { });
        }
        if (this.timeRangeSelect) {
            this.timeRangeSelect.removeEventListener('change', () => { });
        }
    }
    /**
     * 发射股票代码变更事件
     */
    emitSymbolChange(symbol) {
        const event = new CustomEvent('symbol-change', {
            detail: { symbol },
        });
        this.container?.dispatchEvent(event);
    }
    /**
     * 发射时间范围变更事件
     */
    emitTimeRangeChange(range) {
        const event = new CustomEvent('time-range-change', {
            detail: { range },
        });
        this.container?.dispatchEvent(event);
    }
    /**
     * 发射模式变更事件
     */
    emitModeChange(mode) {
        const event = new CustomEvent('mode-change', {
            detail: { mode },
        });
        this.container?.dispatchEvent(event);
    }
}
/**
 * 创建 UI 界面控制器的工厂函数
 *
 * @param config - 配置参数
 * @returns UIInterface 实例
 */
export function createUIInterface(config = {}) {
    return new UIInterface(config);
}
//# sourceMappingURL=interface.js.map