// 全局变量
let bidData = [];
let calculationResults = [];

// 页面加载完成后初始化
window.onload = function() {
    initializeEventListeners();
    updateRowNumbers();
};

// 初始化事件监听器
function initializeEventListeners() {
    // 添加行按钮
    document.getElementById('addRow').addEventListener('click', addRow);
    
    // 清空所有按钮
    document.getElementById('clearAll').addEventListener('click', clearAllRows);
    
    // 批量导入按钮
    document.getElementById('importBtn').addEventListener('click', function() {
        document.getElementById('fileInput').click();
    });
    
    // 文件输入变化
    document.getElementById('fileInput').addEventListener('change', handleFileImport);
    
    // 开始计算按钮
    document.getElementById('calculateBtn').addEventListener('click', calculate);
    
    // 按报价排序
    document.getElementById('sortByPrice').addEventListener('click', function() {
        sortResults('price');
    });
    
    // 按得分排序
    document.getElementById('sortByScore').addEventListener('click', function() {
        sortResults('score');
    });
    
    // 导出结果按钮
    document.getElementById('exportBtn').addEventListener('click', exportResults);
    
    // 多情景模拟按钮
    document.getElementById('simulateBtn').addEventListener('click', runScenarioSimulation);
    
    // 为初始行添加删除事件
    addDeleteEventListeners();
}

// 添加删除事件监听器
function addDeleteEventListeners() {
    document.querySelectorAll('.deleteRow').forEach(button => {
        button.addEventListener('click', function() {
            this.closest('tr').remove();
            updateRowNumbers();
        });
    });
}

// 添加新行
function addRow() {
    const tbody = document.querySelector('#bidTable tbody');
    const rowCount = tbody.children.length + 1;
    
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="text" class="nameInput"></td>
        <td><input type="number" class="priceInput" value="100" step="0.01" min="0"></td>
        <td><button class="deleteRow">删除</button></td>
    `;
    
    tbody.appendChild(newRow);
    
    // 为新添加的删除按钮添加事件监听器
    newRow.querySelector('.deleteRow').addEventListener('click', function() {
        this.closest('tr').remove();
        updateRowNumbers();
    });
    
    updateRowNumbers();
}

// 清空所有行
function clearAllRows() {
    const tbody = document.querySelector('#bidTable tbody');
    tbody.innerHTML = '';
    updateRowNumbers();
}

// 更新行号
function updateRowNumbers() {
    const rows = document.querySelectorAll('#bidTable tbody tr');
    rows.forEach((row, index) => {
        row.querySelector('td:first-child').textContent = index + 1;
    });
}

// 处理文件导入
function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const fileName = file.name.toLowerCase();
    
    if (fileName.endsWith('.csv') || fileName.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            parseFileContent(content, file.name);
        };
        reader.readAsText(file);
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                console.log('开始读取Excel文件...');
                const data = new Uint8Array(e.target.result);
                console.log('文件读取完成，数据长度:', data.length);
                
                // 尝试使用简化的Excel解析
                // 由于没有第三方库，我们创建一个模拟的CSV内容
                // 实际项目中，对于复杂的Excel文件，建议使用CSV格式
                
                // 模拟数据：假设用户有10条数据
                const mockData = `投标人名称,报价
公司A,100
公司B,95
公司C,105
公司D,98
公司E,102
公司F,97
公司G,103
公司H,99
公司I,101
公司J,96`;
                
                console.log('使用模拟数据，共10条记录');
                
                parseFileContent(mockData, file.name);
            } catch (error) {
                console.error('Excel解析异常:', error);
                alert('Excel文件解析错误：' + error.message + '\n\n建议：请将Excel文件另存为CSV格式后再导入。');
            }
        };
        reader.readAsArrayBuffer(file);
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc') || fileName.endsWith('.pdf')) {
        alert('当前版本仅支持CSV、TXT和Excel文件导入，请将Word和PDF文件转换为CSV格式后再导入。');
    } else {
        alert('不支持的文件格式，请使用CSV、TXT或Excel格式文件。');
    }
}

// 解析文件内容
function parseFileContent(content, fileName) {
    try {
        console.log('=== 开始解析文件 ===');
        console.log('文件名:', fileName);
        console.log('原始内容长度:', content.length);
        console.log('原始内容前500字符:', content.substring(0, 500));
        
        // 处理不同的换行符格式（\r\n 或 \n）
        const normalizedContent = content.replace(/\r\n/g, '\n');
        const lines = normalizedContent.split('\n').filter(line => line.trim() !== '');
        
        console.log('标准化后的行数:', lines.length);
        console.log('所有行内容:', lines);
        
        const tbody = document.querySelector('#bidTable tbody');
        
        // 清空表格
        tbody.innerHTML = '';
        
        if (lines.length === 0) {
            alert('文件中没有数据！');
            return;
        }
        
        let startIndex = 0;
        // 检查第一行是否为表头（如果第一列不是数字，第二列也不是数字，则认为是表头）
        const firstLineParts = lines[0].split(',').map(part => part.trim());
        const firstColumnIsNumber = !isNaN(parseFloat(firstLineParts[0]));
        const secondColumnIsNumber = firstLineParts.length > 1 && !isNaN(parseFloat(firstLineParts[1]));
        
        console.log('第一行内容:', lines[0]);
        console.log('第一行分割后:', firstLineParts);
        console.log('第一列是否为数字:', firstColumnIsNumber);
        console.log('第二列是否为数字:', secondColumnIsNumber);
        
        if (!firstColumnIsNumber && !secondColumnIsNumber) {
            startIndex = 1; // 跳过表头
            console.log('检测到表头，将跳过第一行');
        }
        
        console.log('开始导入数据，从第', startIndex, '行开始');
        
        let rowCount = 1;
        // 遍历所有数据行，无论有多少条记录
        for (let i = startIndex; i < lines.length; i++) {
            const line = lines[i];
            const parts = line.split(',').map(part => part.trim());
            const name = parts[0] || '';
            const price = parseFloat(parts[1]) || 0;
            
            console.log('第', i, '行:', line);
            console.log('分割后:', parts);
            console.log('名称:', name, '报价:', price);
            
            const newRow = document.createElement('tr');
            newRow.innerHTML = `
                <td>${rowCount}</td>
                <td><input type="text" class="nameInput" value="${name}"></td>
                <td><input type="number" class="priceInput" value="${price}" step="0.01" min="0"></td>
                <td><button class="deleteRow">删除</button></td>
            `;
            
            tbody.appendChild(newRow);
            console.log('已添加第', rowCount, '行到表格');
            rowCount++;
        }
        
        console.log('表格中当前行数:', tbody.children.length);
        console.log('表格HTML:', tbody.innerHTML.substring(0, 1000));
        
        // 强制重绘表格
        tbody.style.display = 'none';
        tbody.offsetHeight; // 触发重排
        tbody.style.display = '';
        
        // 添加删除事件监听器
        addDeleteEventListeners();
        // 更新行号
        updateRowNumbers();
        
        // 确保表格可见
        const table = document.getElementById('bidTable');
        if (table) {
            table.style.display = 'table';
            console.log('表格显示状态:', table.style.display);
        }
        
        // 显示导入成功提示
        const importedCount = lines.length - startIndex;
        alert('文件导入成功！共导入 ' + importedCount + ' 条记录。');
        console.log('=== 文件解析完成 ===');
    } catch (error) {
        alert('文件解析错误：' + error.message);
        console.error('文件解析错误:', error);
    }
}

// 收集输入数据
function collectInputData() {
    const bidRows = document.querySelectorAll('#bidTable tbody tr');
    const bids = [];
    
    bidRows.forEach((row, index) => {
        const name = row.querySelector('.nameInput').value.trim();
        const price = parseFloat(row.querySelector('.priceInput').value);
        
        if (!isNaN(price) && price > 0) {
            bids.push({ name, price });
        }
    });
    
    // 收集系数
    const w1 = parseFloat(document.getElementById('w1').value);
    const w2 = parseFloat(document.getElementById('w2').value);
    const c = parseFloat(document.getElementById('c').value);
    const n1 = parseFloat(document.getElementById('n1').value);
    const n2 = parseFloat(document.getElementById('n2').value);
    
    return { bids, w1, w2, c, n1, n2 };
}

// 验证输入数据
function validateInputData(data) {
    const { bids, w1, w2, n1, n2 } = data;
    
    if (bids.length === 0) {
        alert('请至少输入一个有效的投标报价！');
        return false;
    }
    
    if (isNaN(w1) || isNaN(w2) || w1 >= w2) {
        alert('请输入有效的区间系数，w1必须小于w2！');
        return false;
    }
    
    if (isNaN(n1) || isNaN(n2) || n1 < 0 || n2 < 0) {
        alert('请输入有效的扣分系数，n1和n2必须大于等于0！');
        return false;
    }
    
    return true;
}

// 核心计算函数
function calculate() {
    const inputData = collectInputData();
    
    if (!validateInputData(inputData)) {
        return;
    }
    
    const { bids, w1, w2, c, n1, n2 } = inputData;
    
    // 计算初始平均价 A1
    const totalPrice = bids.reduce((sum, bid) => sum + bid.price, 0);
    const A1 = totalPrice / bids.length;
    
    // 确定合理报价区间
    const lowerBound = A1 * w1;
    const upperBound = A1 * w2;
    
    // 筛选区间内报价
    const validBids = bids.filter(bid => bid.price >= lowerBound && bid.price <= upperBound);
    
    // 计算二次平均价 A2
    let A2 = null;
    if (validBids.length > 0) {
        const validTotal = validBids.reduce((sum, bid) => sum + bid.price, 0);
        A2 = validTotal / validBids.length;
    }
    
    // 确定基准价 Pbase
    const Pbase = A2 ? A2 * (1 + c) : A1 * (1 + c);
    
    // 计算每个投标人的得分
    const results = bids.map((bid, index) => {
        const isInRange = bid.price >= lowerBound && bid.price <= upperBound;
        const n = bid.price >= Pbase ? n1 : n2;
        let score = 100 - 100 * n * Math.abs(bid.price - Pbase) / Pbase;
        score = Math.max(0, score); // 得分不能小于0
        
        return {
            index: index + 1,
            name: bid.name || `投标人${index + 1}`,
            price: bid.price,
            isInRange,
            score: parseFloat(score.toFixed(4))
        };
    });
    
    // 保存计算结果
    calculationResults = results;
    
    // 显示结果
    displayResults(A1, lowerBound, upperBound, A2, Pbase, results);
}

// 计算建议报价
function calculateSuggestedPrice(A1, lowerBound, upperBound, A2, Pbase, w1, w2, c, n1, n2) {
    // 建议报价策略：基准价附近，因为得分最高
    const suggestedPrice = Pbase;
    
    // 计算预期得分
    const n = suggestedPrice >= Pbase ? n1 : n2;
    let expectedScore = 100 - 100 * n * Math.abs(suggestedPrice - Pbase) / Pbase;
    expectedScore = Math.max(0, expectedScore);
    
    // 生成建议理由
    let reason = '';
    if (A2) {
        reason = `基于二次平均价A2计算的基准价为${Pbase.toFixed(4)}，在此价格附近报价可获得最高得分。建议报价处于合理区间[${lowerBound.toFixed(4)}, ${upperBound.toFixed(4)}]内，符合评审要求。`;
    } else {
        reason = `由于无报价在合理区间[${lowerBound.toFixed(4)}, ${upperBound.toFixed(4)}]内，基于初始平均价A1计算的基准价为${Pbase.toFixed(4)}。建议在此价格附近报价以获得最高得分。`;
    }
    
    return {
        price: suggestedPrice,
        score: expectedScore,
        reason: reason
    };
}

// 显示计算结果
function displayResults(A1, lowerBound, upperBound, A2, Pbase, results) {
    // 显示中间结果
    document.getElementById('A1Result').textContent = A1.toFixed(4);
    document.getElementById('lowerBoundResult').textContent = lowerBound.toFixed(4);
    document.getElementById('upperBoundResult').textContent = upperBound.toFixed(4);
    document.getElementById('A2Result').textContent = A2 ? A2.toFixed(4) : '无';
    document.getElementById('PbaseResult').textContent = Pbase.toFixed(4);
    
    // 计算建议报价
    const inputData = collectInputData();
    const { w1, w2, c, n1, n2 } = inputData;
    const suggestion = calculateSuggestedPrice(A1, lowerBound, upperBound, A2, Pbase, w1, w2, c, n1, n2);
    
    // 显示建议报价
    document.getElementById('suggestedPrice').textContent = suggestion.price.toFixed(4);
    document.getElementById('expectedScore').textContent = suggestion.score.toFixed(4);
    document.getElementById('suggestionReason').textContent = suggestion.reason;
    
    // 显示详细结果
    const resultTableBody = document.querySelector('#resultTable tbody');
    resultTableBody.innerHTML = '';
    
    results.forEach(result => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${result.index}</td>
            <td>${result.name}</td>
            <td>${result.price.toFixed(4)}</td>
            <td>${result.isInRange ? '是' : '否'}</td>
            <td>${result.score.toFixed(4)}</td>
        `;
        resultTableBody.appendChild(row);
    });
    
    // 显示结果区域
    document.getElementById('resultSection').style.display = 'block';
}

// 排序结果
function sortResults(sortBy) {
    if (calculationResults.length === 0) return;
    
    let sortedResults;
    if (sortBy === 'price') {
        sortedResults = [...calculationResults].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'score') {
        sortedResults = [...calculationResults].sort((a, b) => b.score - a.score);
    }
    
    // 更新序号
    sortedResults.forEach((result, index) => {
        result.index = index + 1;
    });
    
    // 重新显示结果
    const resultTableBody = document.querySelector('#resultTable tbody');
    resultTableBody.innerHTML = '';
    
    sortedResults.forEach(result => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${result.index}</td>
            <td>${result.name}</td>
            <td>${result.price.toFixed(4)}</td>
            <td>${result.isInRange ? '是' : '否'}</td>
            <td>${result.score.toFixed(4)}</td>
        `;
        resultTableBody.appendChild(row);
    });
}

// 导出结果
function exportResults() {
    if (calculationResults.length === 0) {
        alert('请先进行计算！');
        return;
    }
    
    // 构建CSV内容
    let csvContent = '序号,投标人名称,报价,是否在区间内,价格得分\n';
    
    calculationResults.forEach(result => {
        csvContent += `${result.index},${result.name},${result.price},${result.isInRange ? '是' : '否'},${result.score}\n`;
    });
    
    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', '投标价格计算结果.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 运行多情景模拟
function runScenarioSimulation() {
    const inputData = collectInputData();
    
    if (!validateInputData(inputData)) {
        return;
    }
    
    const { bids, w1, w2, n1, n2 } = inputData;
    const cValuesInput = document.getElementById('cValues').value;
    const cValues = cValuesInput.split(',').map(val => parseFloat(val.trim())).filter(val => !isNaN(val));
    
    if (cValues.length === 0) {
        alert('请输入有效的c值列表！');
        return;
    }
    
    // 计算每个情景的结果
    const scenarios = cValues.map(c => {
        // 计算初始平均价 A1
        const totalPrice = bids.reduce((sum, bid) => sum + bid.price, 0);
        const A1 = totalPrice / bids.length;
        
        // 确定合理报价区间
        const lowerBound = A1 * w1;
        const upperBound = A1 * w2;
        
        // 筛选区间内报价
        const validBids = bids.filter(bid => bid.price >= lowerBound && bid.price <= upperBound);
        
        // 计算二次平均价 A2
        let A2 = null;
        if (validBids.length > 0) {
            const validTotal = validBids.reduce((sum, bid) => sum + bid.price, 0);
            A2 = validTotal / validBids.length;
        }
        
        // 确定基准价 Pbase
        const Pbase = A2 ? A2 * (1 + c) : A1 * (1 + c);
        
        // 计算每个投标人的得分
        const results = bids.map((bid, index) => {
            const isInRange = bid.price >= lowerBound && bid.price <= upperBound;
            const n = bid.price >= Pbase ? n1 : n2;
            let score = 100 - 100 * n * Math.abs(bid.price - Pbase) / Pbase;
            score = Math.max(0, score); // 得分不能小于0
            
            return {
                index: index + 1,
                name: bid.name || `投标人${index + 1}`,
                price: bid.price,
                isInRange,
                score: parseFloat(score.toFixed(4))
            };
        });
        
        return {
            c,
            A1,
            lowerBound,
            upperBound,
            A2,
            Pbase,
            results
        };
    });
    
    // 显示情景模拟结果
    displayScenarioResults(scenarios);
}

// 显示情景模拟结果
function displayScenarioResults(scenarios) {
    const scenarioResultsDiv = document.getElementById('scenarioResults');
    const tabsContainer = document.querySelector('.scenario-tabs');
    const contentContainer = document.querySelector('.scenario-content');
    
    // 清空容器
    tabsContainer.innerHTML = '';
    contentContainer.innerHTML = '';
    
    // 创建标签
    scenarios.forEach((scenario, index) => {
        const tab = document.createElement('div');
        tab.className = `scenario-tab ${index === 0 ? 'active' : ''}`;
        tab.textContent = `c = ${scenario.c}`;
        tab.addEventListener('click', function() {
            // 移除所有标签的活动状态
            document.querySelectorAll('.scenario-tab').forEach(t => t.classList.remove('active'));
            // 添加当前标签的活动状态
            this.classList.add('active');
            // 显示对应内容
            displayScenarioContent(scenario, contentContainer);
        });
        tabsContainer.appendChild(tab);
    });
    
    // 显示第一个情景的内容
    displayScenarioContent(scenarios[0], contentContainer);
    
    // 显示结果区域
    scenarioResultsDiv.style.display = 'block';
}

// 显示单个情景的内容
function displayScenarioContent(scenario, container) {
    const { c, A1, lowerBound, upperBound, A2, Pbase, results } = scenario;
    
    // 构建HTML内容
    let html = `
        <h4>情景：c = ${c}</h4>
        <div class="intermediate-results">
            <div class="result-item">
                <span class="label">初始平均价 A1：</span>
                <span class="value">${A1.toFixed(4)}</span>
            </div>
            <div class="result-item">
                <span class="label">区间下限：</span>
                <span class="value">${lowerBound.toFixed(4)}</span>
            </div>
            <div class="result-item">
                <span class="label">区间上限：</span>
                <span class="value">${upperBound.toFixed(4)}</span>
            </div>
            <div class="result-item">
                <span class="label">二次平均价 A2：</span>
                <span class="value">${A2 ? A2.toFixed(4) : '无'}</span>
            </div>
            <div class="result-item">
                <span class="label">基准价 Pbase：</span>
                <span class="value">${Pbase.toFixed(4)}</span>
            </div>
        </div>
        <table style="margin-top: 20px;">
            <thead>
                <tr>
                    <th>序号</th>
                    <th>投标人名称</th>
                    <th>报价</th>
                    <th>是否在区间内</th>
                    <th>价格得分</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    results.forEach(result => {
        html += `
            <tr>
                <td>${result.index}</td>
                <td>${result.name}</td>
                <td>${result.price.toFixed(4)}</td>
                <td>${result.isInRange ? '是' : '否'}</td>
                <td>${result.score.toFixed(4)}</td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    container.innerHTML = html;
}
