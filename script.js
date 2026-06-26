// --- DOM Elements ---
const expressionInput = document.getElementById('expressionInput');
const outputDisplay = document.getElementById('outputDisplay');
const calcButtons = document.querySelectorAll('.calc-btn'); // Selects hardcoded buttons
const varNameInput = document.getElementById('varName');
const varValueInput = document.getElementById('varValue');
const addVarBtn = document.getElementById('addVarBtn');
const variablesList = document.getElementById('variablesList');
const historyList = document.getElementById('historyList');
const varError = document.getElementById('varError');

// --- State Management ---
const CONSTANTS = { pi: 3.1415, e: 2.7182 };
let userVariables = {};
let history = [];

// --- Initialization ---
const init = () => {
    // Attach listeners to hardcoded buttons
    calcButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const value = btn.dataset.value; // Retrieves from data-value="..."
            handleButtonClick(value);
        });
    });
    
    // Dynamic evaluation on typing
    expressionInput.addEventListener('input', evaluateDynamic);
    
    // Variable creation
    addVarBtn.addEventListener('click', handleAddVariable);
};

// --- Module 4: Handle Button Clicks ---
const handleButtonClick = (value) => {
    if (value === 'C') {
        expressionInput.value = '';
        outputDisplay.textContent = 'Result: 0.0000';
        outputDisplay.style.color = 'black';
        return;
    }

    if (value === '<-') {
        expressionInput.value = expressionInput.value.slice(0, -1);
        evaluateDynamic();
        return;
    }

    if (value === '=') {
        const finalResult = evaluateDynamic();
        if (finalResult !== null) {
            addToHistory(expressionInput.value, finalResult);
        }
        return;
    }

    // Append value to input
    expressionInput.value += value;
    evaluateDynamic();
};

// --- Module 1 & 5: Expressions & Exceptions ---
const evaluateDynamic = () => {
    let raw = expressionInput.value;
    
    // Trim white spaces per requirements
    raw = raw.replace(/\s+/g, '');

    if (!raw) {
        outputDisplay.textContent = 'Result: 0.0000';
        outputDisplay.style.color = 'black';
        return null;
    }

    try {
        let parsed = raw;

        // 1. Replace constants
        parsed = parsed.replace(/\bpi\b/g, CONSTANTS.pi);
        parsed = parsed.replace(/\be\b/g, CONSTANTS.e);

        // 2. Replace user variables
        for (const [name, val] of Object.entries(userVariables)) {
            parsed = parsed.replace(new RegExp(`\\b${name}\\b`, 'g'), val);
        }

        // 3. Replace mathematical functions
        parsed = parsed.replace(/sin\(/g, 'Math.sin(');
        parsed = parsed.replace(/cos\(/g, 'Math.cos(');
        parsed = parsed.replace(/tan\(/g, 'Math.tan(');
        parsed = parsed.replace(/sqrt\(/g, 'Math.sqrt(');
        
        // 4. Replace Exponentiation
        parsed = parsed.replace(/\^/g, '**');

        // Evaluate using Function constructor
        const result = new Function(`return ${parsed}`)();

        // Handle Exceptions
        if (!Number.isFinite(result) || Number.isNaN(result)) {
            throw new Error("Mathematical error");
        }

        // Module 3: Fixed to 4 decimal points
        const formattedResult = Number(result).toFixed(4);
        outputDisplay.textContent = `Result: ${formattedResult}`;
        outputDisplay.style.color = 'black';
        
        return formattedResult;

    } catch (error) {
        outputDisplay.textContent = `Error: Incomplete or invalid expression`;
        outputDisplay.style.color = 'red';
        return null;
    }
};

// --- Module 6: Variables & Constants ---
const handleAddVariable = () => {
    const name = varNameInput.value.trim();
    const val = Number(varValueInput.value);

    varError.textContent = '';

    if (!name || isNaN(val)) {
        varError.textContent = 'Invalid name or value.';
        return;
    }

    if (CONSTANTS.hasOwnProperty(name)) {
        varError.textContent = `Cannot override constant '${name}'.`;
        return;
    }

    userVariables[name] = val;
    renderVariables();
    evaluateDynamic(); 
    
    varNameInput.value = '';
    varValueInput.value = '';
};

const renderVariables = () => {
    variablesList.innerHTML = `
        <li><strong>pi</strong>: 3.1415</li>
        <li><strong>e</strong>: 2.7182</li>
    `;

    for (const [name, val] of Object.entries(userVariables)) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${name}</strong>: ${val}`;
        variablesList.appendChild(li);
    }
};

// --- Module 7: History ---
const addToHistory = (expression, result) => {
    const historyItem = { id: Date.now(), expression, result };
    history.unshift(historyItem);
    renderHistory();
};

const deleteHistoryItem = (id, event) => {
    event.stopPropagation();
    history = history.filter(item => item.id !== id);
    renderHistory();
};

const renderHistory = () => {
    historyList.innerHTML = '';
    
    history.forEach(item => {
        const li = document.createElement('li');
        
        const textSpan = document.createElement('span');
        textSpan.textContent = `${item.expression} = ${item.result}`;
        
        li.addEventListener('click', () => {
            expressionInput.value = item.expression;
            evaluateDynamic();
        });

        const delBtn = document.createElement('button');
        delBtn.textContent = 'X';
        delBtn.className = 'delete-btn';
        delBtn.addEventListener('click', (e) => deleteHistoryItem(item.id, e));

        li.appendChild(textSpan);
        li.appendChild(delBtn);
        historyList.appendChild(li);
    });
};

// Start App
init();