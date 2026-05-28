// 设备数据
const devices = [
    { id: 'A-001', name: '温度监测终端', location: 'A区1号电缆井', status: 'normal', temp: 45.2, current: 125.6, resistance: 98.5, tcnStatus: 'Normal', tcnConf: 97.2 },
    { id: 'A-002', name: '电流监测终端', location: 'A区2号电缆井', status: 'normal', temp: 52.8, current: 142.3, resistance: 85.2, tcnStatus: 'Normal', tcnConf: 95.8 },
    { id: 'A-003', name: '综合监测终端', location: 'A区3号电缆井', status: 'warning', temp: 78.5, current: 168.9, resistance: 45.6, tcnStatus: 'Degradation', tcnConf: 88.5 },
    { id: 'A-007', name: '绝缘监测终端', location: 'A区7号电缆井', status: 'warning', temp: 62.3, current: 155.2, resistance: 62.1, tcnStatus: 'Degradation', tcnConf: 82.3 },
    { id: 'B-005', name: '绝缘监测终端', location: 'B区5号电缆井', status: 'warning', temp: 78.5, current: 168.9, resistance: 45.6, tcnStatus: 'Degradation', tcnConf: 88.5 },
    { id: 'B-006', name: '温度监测终端', location: 'B区6号电缆井', status: 'normal', temp: 38.6, current: 98.4, resistance: 102.3, tcnStatus: 'Normal', tcnConf: 98.1 },
    { id: 'B-012', name: '综合监测终端', location: 'B区12号电缆井', status: 'normal', temp: 42.1, current: 118.7, resistance: 92.4, tcnStatus: 'Normal', tcnConf: 96.5 },
    { id: 'C-008', name: '综合监测终端', location: 'C区8号电缆井', status: 'fault', temp: 0, current: 0, resistance: 0, tcnStatus: 'Fault', tcnConf: 95.1 },
    { id: 'C-009', name: '电流监测终端', location: 'C区9号电缆井', status: 'normal', temp: 41.2, current: 112.7, resistance: 96.8, tcnStatus: 'Normal', tcnConf: 97.8 },
    { id: 'C-011', name: '温度监测终端', location: 'C区11号电缆井', status: 'normal', temp: 39.8, current: 108.5, resistance: 99.2, tcnStatus: 'Normal', tcnConf: 96.9 }
];

// 告警数据
const alarms = [
    { time: '2024-06-15 14:30:25', device: 'A-003', type: '温度异常', detail: '电缆温度达到85°C，超过阈值80°C', level: 'critical', status: 'pending' },
    { time: '2024-06-15 14:15:12', device: 'B-005', type: '绝缘下降', detail: '绝缘电阻降至45.6MΩ，低于阈值50MΩ', level: 'warning', status: 'processing' },
    { time: '2024-06-15 13:45:38', device: 'A-007', type: '电流异常', detail: '电流波动超过±15%', level: 'warning', status: 'pending' },
    { time: '2024-06-15 12:15:42', device: 'C-008', type: '通信中断', detail: '设备通信超时超过5分钟', level: 'info', status: 'resolved' },
    { time: '2024-06-15 10:28:55', device: 'B-012', type: '电量低', detail: '备用电池电量低于20%', level: 'info', status: 'resolved' }
];

let currentPage = 'home';
let currentTab = 'home';
let charts = {};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    renderDeviceList();
    renderAlarmList();
    renderPredictionList();
    initCharts();
    updateStats();
}

// 切换页面
function switchPage(pageId) {
    currentPage = pageId;

    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // 显示目标页面
    document.getElementById(`page-${pageId}`).classList.add('active');

    // 更新导航栏
    const titles = {
        'home': '电缆监测',
        'monitor': '实时监测',
        'alarm': '告警管理',
        'tcn': 'TCN故障预测',
        'scan': '扫码巡检',
        'map': '设备地图',
        'report': '报表导出',
        'settings': '系统设置',
        'profile': '个人中心'
    };
    document.getElementById('navTitle').textContent = titles[pageId] || '电缆监测';

    // 显示返回按钮（首页和底部标签页除外）
    const backBtn = document.getElementById('backBtn');
    if (['home', 'monitor', 'alarm', 'profile'].includes(pageId)) {
        backBtn.style.display = 'none';
    } else {
        backBtn.style.display = 'block';
    }

    // 更新底部标签栏
    if (['home', 'monitor', 'alarm', 'profile'].includes(pageId)) {
        updateTabBar(pageId);
    }

    // 重新初始化图表
    setTimeout(() => {
        initPageCharts(pageId);
    }, 100);
}

// 切换底部标签
function switchTab(tabName) {
    currentTab = tabName;
    switchPage(tabName);
    updateTabBar(tabName);
}

// 更新标签栏
function updateTabBar(tabName) {
    document.querySelectorAll('.tab-item').forEach(item => {
        item.classList.remove('active');
    });

    const tabMap = {
        'home': 0,
        'monitor': 1,
        'alarm': 2,
        'profile': 3
    };

    const index = tabMap[tabName];
    if (index !== undefined) {
        document.querySelectorAll('.tab-item')[index].classList.add('active');
    }
}

// 返回上一页
function goBack() {
    switchPage('home');
}

// 初始化图表
function initCharts() {
    initLoadChartMini();
    initTcnChartMini();
}

function initPageCharts(pageId) {
    switch(pageId) {
        case 'home':
            if (charts.loadChartMini) charts.loadChartMini.resize();
            break;
        case 'tcn':
            if (charts.tcnChartMini) charts.tcnChartMini.resize();
            break;
    }
}

// 负荷图表
function initLoadChartMini() {
    const chartDom = document.getElementById('loadChartMini');
    if (!chartDom) return;

    charts.loadChartMini = echarts.init(chartDom);
    const option = {
        grid: { top: 10, right: 10, bottom: 20, left: 30 },
        xAxis: {
            type: 'category',
            data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
            axisLabel: { fontSize: 10 }
        },
        yAxis: {
            type: 'value',
            axisLabel: { fontSize: 10, formatter: '{value}%' }
        },
        series: [{
            type: 'line',
            smooth: true,
            data: [45, 40, 55, 72, 70, 58],
            itemStyle: { color: '#07c160' },
            areaStyle: {
                color: {
                    type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [{ offset: 0, color: 'rgba(7, 193, 96, 0.3)' }, { offset: 1, color: 'rgba(7, 193, 96, 0.05)' }]
                }
            },
            symbol: 'none'
        }]
    };
    charts.loadChartMini.setOption(option);
}

// TCN图表
function initTcnChartMini() {
    const chartDom = document.getElementById('tcnChartMini');
    if (!chartDom) return;

    charts.tcnChartMini = echarts.init(chartDom);
    const option = {
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            label: { show: true, fontSize: 10, formatter: '{b}\n{d}%' },
            data: [
                { value: 4251, name: 'Normal', itemStyle: { color: '#07c160' } },
                { value: 4013, name: 'Degradation', itemStyle: { color: '#f39c12' } },
                { value: 1189, name: 'Fault', itemStyle: { color: '#e74c3c' } }
            ]
        }]
    };
    charts.tcnChartMini.setOption(option);
}

// 渲染设备列表
function renderDeviceList() {
    const list = document.getElementById('deviceList');
    if (!list) return;

    list.innerHTML = devices.map(device => `
        <div class="device-card ${device.status}" onclick="showDeviceDetail('${device.id}')">
            <div class="device-header">
                <span class="device-id">${device.id}</span>
                <span class="device-status ${device.status}">${getStatusText(device.status)}</span>
            </div>
            <div class="device-metrics">
                <div class="metric-item">
                    <div class="metric-value">${device.status === 'fault' ? '--' : device.temp + '°C'}</div>
                    <div class="metric-label">温度</div>
                </div>
                <div class="metric-item">
                    <div class="metric-value">${device.status === 'fault' ? '--' : device.current + 'A'}</div>
                    <div class="metric-label">电流</div>
                </div>
                <div class="metric-item">
                    <div class="metric-value">${device.status === 'fault' ? '--' : device.resistance + 'MΩ'}</div>
                    <div class="metric-label">绝缘电阻</div>
                </div>
            </div>
            <div class="device-tcn">
                <span class="tcn-label">TCN预测:</span>
                <span class="class-badge ${device.tcnStatus.toLowerCase()}">${device.tcnStatus} (${device.tcnConf}%)</span>
            </div>
        </div>
    `).join('');
}

// 渲染告警列表
function renderAlarmList() {
    const list = document.getElementById('alarmListFull');
    if (!list) return;

    list.innerHTML = alarms.map(alarm => `
        <div class="alarm-card ${alarm.level}" onclick="showAlarmDetail('${alarm.device}')">
            <div class="alarm-card-header">
                <span class="alarm-card-title">${alarm.device} ${alarm.type}</span>
                <span class="alarm-card-time">${alarm.time.split(' ')[1]}</span>
            </div>
            <div class="alarm-card-body">${alarm.detail}</div>
            <div class="alarm-card-footer">
                <span class="alarm-level ${alarm.level}">${getLevelText(alarm.level)}</span>
                <span class="alarm-status ${alarm.status}">${getStatusText2(alarm.status)}</span>
            </div>
        </div>
    `).join('');
}

// 渲染预测列表
function renderPredictionList() {
    const list = document.getElementById('predictionList');
    if (!list) return;

    list.innerHTML = devices.map(device => `
        <div class="prediction-card ${device.tcnStatus.toLowerCase()}">
            <span class="pred-device">${device.id}</span>
            <span class="class-badge ${device.tcnStatus.toLowerCase()}">${device.tcnStatus}</span>
            <span class="pred-confidence">${device.tcnConf}%</span>
        </div>
    `).join('');
}

// 更新统计数据
function updateStats() {
    const total = devices.length;
    const normal = devices.filter(d => d.status === 'normal').length;
    const warning = devices.filter(d => d.status === 'warning').length;
    const fault = devices.filter(d => d.status === 'fault').length;

    document.getElementById('deviceTotal').textContent = total;
    document.getElementById('deviceNormal').textContent = normal;
    document.getElementById('deviceAlarm').textContent = warning;
    document.getElementById('deviceFault').textContent = fault;
    document.getElementById('alarmTabBadge').textContent = warning;
}

// 获取状态文本
function getStatusText(status) {
    const map = { 'normal': '正常', 'warning': '告警', 'fault': '故障' };
    return map[status] || status;
}

function getLevelText(level) {
    const map = { 'critical': '紧急', 'warning': '警告', 'info': '提示' };
    return map[level] || level;
}

function getStatusText2(status) {
    const map = { 'pending': '待处理', 'processing': '处理中', 'resolved': '已处理' };
    return map[status] || status;
}

// 显示设备详情
function showDeviceDetail(deviceId) {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;
    alert(`设备详情\n\n编号: ${device.id}\n名称: ${device.name}\n位置: ${device.location}\n状态: ${getStatusText(device.status)}\n温度: ${device.temp}°C\n电流: ${device.current}A\n绝缘电阻: ${device.resistance}MΩ\nTCN预测: ${device.tcnStatus} (${device.tcnConf}%)`);
}

// 显示告警详情
function showAlarmDetail(deviceId) {
    const alarm = alarms.find(a => a.device === deviceId);
    if (!alarm) return;
    alert(`告警详情\n\n设备: ${alarm.device}\n类型: ${alarm.type}\n详情: ${alarm.detail}\n级别: ${getLevelText(alarm.level)}\n状态: ${getStatusText2(alarm.status)}\n时间: ${alarm.time}`);
}

// 筛选设备
function filterDevices() {
    // 简化实现
    renderDeviceList();
}

// 筛选告警
function filterAlarms(level) {
    document.querySelectorAll('.alarm-tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    const list = document.getElementById('alarmListFull');
    const filtered = level === 'all' ? alarms : alarms.filter(a => a.level === level);

    list.innerHTML = filtered.map(alarm => `
        <div class="alarm-card ${alarm.level}" onclick="showAlarmDetail('${alarm.device}')">
            <div class="alarm-card-header">
                <span class="alarm-card-title">${alarm.device} ${alarm.type}</span>
                <span class="alarm-card-time">${alarm.time.split(' ')[1]}</span>
            </div>
            <div class="alarm-card-body">${alarm.detail}</div>
            <div class="alarm-card-footer">
                <span class="alarm-level ${alarm.level}">${getLevelText(alarm.level)}</span>
                <span class="alarm-status ${alarm.status}">${getStatusText2(alarm.status)}</span>
            </div>
        </div>
    `).join('');
}

// 下载报表
function downloadReport(type) {
    const names = {
        'monthly': '月度运行报告',
        'alarm': '告警统计报表',
        'tcn': 'TCN预测分析报告',
        'maintenance': '设备维护报告'
    };
    alert(`正在下载: ${names[type] || type}`);
}

// 编辑设置
function editSetting(type) {
    const names = {
        'temp': '温度告警阈值',
        'resistance': '绝缘电阻阈值',
        'current': '电流波动阈值',
        'prediction': '预测周期',
        'confidence': '置信度阈值',
        'model': '模型版本',
        'lora': 'LoRa通信频率',
        'nbiot': 'NB-IoT上报间隔',
        'user': '用户管理',
        'about': '关于系统'
    };
    alert(`编辑设置: ${names[type] || type}`);
}
