let currentSep = 'auto';

document.querySelectorAll('.sep-chip').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.sep-chip').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentSep = this.dataset.sep;
        document.getElementById('customSep').value = '';
    });
});

document.getElementById('customSep').addEventListener('input', function() {
    if (this.value) {
        document.querySelectorAll('.sep-chip').forEach(b => b.classList.remove('active'));
        currentSep = this.value;
    }
});

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2000);
}

function getSepRegex() {
    if (currentSep === 'auto') {
        return /[ \t，、；|]+/;
    }
    if (currentSep === '\\t') return /\t+/;
    if (currentSep === ' ') return /\s+/;
    return new RegExp(currentSep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '+');
}

function convert() {
    const raw = document.getElementById('inputText').value.trim();
    if (!raw) { showToast('请先输入文字'); return; }

    const lines = raw.split(/\r?\n/).filter(l => l.trim());
    if (lines.length === 0) { showToast('没有有效内容'); return; }

    const sep = getSepRegex();
    const rows = lines.map(line => line.split(sep).filter(c => c.trim()));

    const maxCols = Math.max(...rows.map(r => r.length));

    renderTable(rows, maxCols);
    showToast('已生成 ' + lines.length + ' 行 x ' + maxCols + ' 列');
}

function renderTable(rows, maxCols) {
    const out = document.getElementById('outputArea');

    let html = '<div class="table-wrap"><table><thead><tr>';
    html += '<th class="row-num">#</th>';
    for (let i = 0; i < maxCols; i++) {
        html += '<th class="col-num">列 ' + (i + 1) + '</th>';
    }
    html += '</tr></thead><tbody>';

    rows.forEach(function(cols, ri) {
        html += '<tr>';
        html += '<td class="row-num">' + (ri + 1) + '</td>';
        for (let ci = 0; ci < maxCols; ci++) {
            var val = cols[ci] || '';
            var esc = val.replace(/</g, '&lt;').replace(/>/g, '&gt;');
            html += '<td>' + esc + '</td>';
        }
        html += '</tr>';
    });

    html += '</tbody></table></div>';
    html += '<div class="stats">';
    html += '<div>共 <span>' + rows.length + '</span> 行</div>';
    html += '<div>共 <span>' + maxCols + '</span> 列</div>';
    html += '<div>总计 <span>' + rows.flat().length + '</span> 个单元格</div>';
    html += '</div>';
    html += '<div class="action-btns" style="margin-top:12px;">';
    html += '<button class="btn btn-secondary" onclick="copyTSV()">复制表格</button>';
    html += '<button class="btn btn-secondary" onclick="exportExcel()">导出 Excel</button>';
    html += '</div>';

    out.innerHTML = html;
}

function copyTSV() {
    const raw = document.getElementById('inputText').value.trim();
    if (!raw) return;
    const sep = getSepRegex();
    const lines = raw.split(/\r?\n/).filter(l => l.trim());
    const tsv = lines.map(function(l) { return l.split(sep).filter(c => c.trim()).join('\t'); }).join('\n');
    navigator.clipboard.writeText(tsv).then(function() { showToast('已复制到剪贴板'); });
}

function exportExcel() {
    const raw = document.getElementById('inputText').value.trim();
    if (!raw) return;
    const sep = getSepRegex();
    const lines = raw.split(/\r?\n/).filter(l => l.trim());
    const rows = lines.map(function(l) { return l.split(sep).filter(c => c.trim()); });
    const maxCols = Math.max(...rows.map(r => r.length));

    // 构建 aoa 数据（Array of Arrays）
    var aoa = [];
    // 表头
    var header = ['序号'];
    for (var i = 0; i < maxCols; i++) {
        header.push('列' + (i + 1));
    }
    aoa.push(header);

    // 数据行
    rows.forEach(function(cols, ri) {
        var row = [ri + 1];
        for (var i = 0; i < maxCols; i++) {
            row.push(cols[i] || '');
        }
        aoa.push(row);
    });

    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, '文字转多列表格.xlsx');
    showToast('Excel 已导出');
}

function clearAll() {
    document.getElementById('inputText').value = '';
    document.getElementById('outputArea').innerHTML = '<div class="empty-state"><p>输入文字后点击「转换」查看结果</p></div>';
    showToast('已清空');
}

function loadExample() {
    var ex = '谷饲牛胸骨 3100美金\n澳洲和牛 M9+ 5800元/公斤\n三文鱼刺身 日式 新鲜 128元\n法式鹅肝 顶级 A级 2200元\n伊比利亚火腿 48个月 黑标 3500元';
    document.getElementById('inputText').value = ex;
    convert();
}

document.getElementById('inputText').addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') convert();
});
