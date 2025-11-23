const rowsSelect = document.getElementById('rows');
const colsSelect = document.getElementById('cols');
const generateMatrixBtn = document.getElementById('generateMatrix');
const matrixContainer = document.getElementById('matrixContainer');
const resultContainer = document.getElementById('resultContainer');
const augmentedCheckbox = document.getElementById('augmented');

let matrix = [];
let rows = parseInt(rowsSelect.value);
let cols = parseInt(colsSelect.value);
let augmented = augmentedCheckbox.checked;

function generateMatrix() {
    rows = parseInt(rowsSelect.value);
    cols = parseInt(colsSelect.value);
    augmented = augmentedCheckbox.checked;

    let totalCols = augmented ? cols+1 : cols;

    matrixContainer.innerHTML = '';
    matrixContainer.style.gridTemplateColumns = `repeat(${totalCols}, 70px)`;

    matrix = Array.from({length: rows}, () => Array(totalCols).fill(0));

    for(let i=0;i<rows;i++){
        for(let j=0;j<totalCols;j++){
            const input = document.createElement('input');
            input.type = 'number';
            input.id = `cell-${i}-${j}`;
            input.placeholder = '0';
            input.addEventListener('keydown', (e)=>{
                if(e.key === 'Enter'){
                    let nextInput = document.getElementById(`cell-${i}-${j+1}`) 
                        || document.getElementById(`cell-${i+1}-0`);
                    if(nextInput) nextInput.focus();
                }
            });
            input.addEventListener('input', ()=>{
                matrix[i][j] = parseFloat(input.value) || 0;
            });
            matrixContainer.appendChild(input);
        }
    }
}

generateMatrixBtn.addEventListener('click', generateMatrix);
generateMatrix(); // default

// Utility
function copyMatrix(mat){ return mat.map(row=>[...row]); }
function printMatrix(mat){ return mat.map(row=>row.join('\t')).join('\n'); }
function updateMatrixInputs(){ for(let i=0;i<matrix.length;i++){ for(let j=0;j<matrix[0].length;j++){ const input = document.getElementById(`cell-${i}-${j}`); if(input) input.value = matrix[i][j]; } }}

// Row Operations
function rowSwap(mat,i,j){ [mat[i],mat[j]]=[mat[j],mat[i]]; }
function rowScale(mat,i,k){ mat[i]=mat[i].map(v=>v*k); }
function rowReplace(mat,i,j,k){ for(let c=0;c<mat[0].length;c++){ mat[i][c]+=k*mat[j][c]; } }

// Gaussian Elimination
function gaussianElimination(mat){
    let m = copyMatrix(mat);
    const r = m.length, c = m[0].length;
    let steps = [];
    for(let i=0;i<r;i++){
        let pivot = m[i][i];
        if(pivot===0){ for(let k=i+1;k<r;k++){ if(m[k][i]!==0){ rowSwap(m,i,k); steps.push(`Swap row ${i+1} with row ${k+1}:\n${printMatrix(m)}\n`); pivot=m[i][i]; break; } } }
        if(pivot===0) continue;
        for(let j=i+1;j<r;j++){
            let f=-m[j][i]/pivot;
            rowReplace(m,j,i,f);
            steps.push(`R${j+1} -> R${j+1} + (${f.toFixed(2)})*R${i+1}:\n${printMatrix(m)}\n`);
        }
    }
    return {matrix:m,steps};
}

// Gauss-Jordan Elimination
function gaussJordan(mat){
    let m = copyMatrix(mat);
    const r=m.length,c=m[0].length;
    let steps=[];
    for(let i=0;i<r;i++){
        let pivot=m[i][i];
        if(pivot===0){ for(let k=i+1;k<r;k++){ if(m[k][i]!==0){ rowSwap(m,i,k); steps.push(`Swap row ${i+1} with row ${k+1}:\n${printMatrix(m)}\n`); pivot=m[i][i]; break; } } }
        if(pivot===0) continue;
        rowScale(m,i,1/pivot);
        steps.push(`Scale row ${i+1} by ${1/pivot}:\n${printMatrix(m)}\n`);
        for(let j=0;j<r;j++){
            if(j!==i){ let f=-m[j][i]; rowReplace(m,j,i,f); steps.push(`R${j+1} -> R${j+1} + (${f.toFixed(2)})*R${i+1}:\n${printMatrix(m)}\n`); }
        }
    }
    return {matrix:m,steps};
}

// Rank
function computeRank(mat){
    const {matrix} = gaussJordan(mat);
    let rank=0;
    for(let row of matrix) if(row.some(v=>Math.abs(v)>1e-8)) rank++;
    return rank;
}

// Solve System
function solveSystem(mat){
    const r=mat.length, c=mat[0].length;
    const {matrix:m} = gaussJordan(mat);
    let rankA = computeRank(mat.map(r=>r.slice(0,c-1)));
    let rankAug = computeRank(mat);
    let type='';
    if(rankA < rankAug) type="No Solution";
    else if(rankA === rankAug && rankA===c-1) type="Unique Solution";
    else type="Infinite Solutions";

    let solutions=[];
    if(type==="Unique Solution"){
        for(let i=0;i<r;i++) solutions.push(m[i][c-1].toFixed(4));
    }
    return {type,solutions};
}

// Event Listeners
document.getElementById('rowSwapBtn').addEventListener('click', ()=>{
    let i=parseInt(prompt("Enter first row index (1-based):"))-1;
    let j=parseInt(prompt("Enter second row index (1-based):"))-1;
    rowSwap(matrix,i,j);
    updateMatrixInputs();
    resultContainer.textContent=`Swapped row ${i+1} and row ${j+1}:\n${printMatrix(matrix)}`;
});
document.getElementById('rowScaleBtn').addEventListener('click', ()=>{
    let i=parseInt(prompt("Enter row index (1-based):"))-1;
    let k=parseFloat(prompt("Enter scale factor:"));
    rowScale(matrix,i,k);
    updateMatrixInputs();
    resultContainer.textContent=`Scaled row ${i+1} by ${k}:\n${printMatrix(matrix)}`;
});
document.getElementById('rowReplaceBtn').addEventListener('click', ()=>{
    let i=parseInt(prompt("Enter target row index (1-based):"))-1;
    let j=parseInt(prompt("Enter source row index (1-based):"))-1;
    let k=parseFloat(prompt("Enter multiplier:"));
    rowReplace(matrix,i,j,k);
    updateMatrixInputs();
    resultContainer.textContent=`R${i+1} -> R${i+1} + (${k})*R${j+1}:\n${printMatrix(matrix)}`;
});
document.getElementById('gaussianBtn').addEventListener('click', ()=>{
    const {steps} = gaussianElimination(matrix);
    resultContainer.textContent = steps.join('\n');
});
document.getElementById('gaussJordanBtn').addEventListener('click', ()=>{
    const {steps} = gaussJordan(matrix);
    resultContainer.textContent = steps.join('\n');
});
document.getElementById('rankBtn').addEventListener('click', ()=>{
    const rank = computeRank(matrix);
    resultContainer.textContent = `Rank of matrix: ${rank}`;
});
document.getElementById('solveBtn').addEventListener('click', ()=>{
    const {type,solutions} = solveSystem(matrix);
    let text=`Solution Type: ${type}`;
    if(solutions.length>0) text+='\nSolutions:\n'+solutions.map((v,i)=>`x${i+1}=${v}`).join('\n');
    resultContainer.textContent = text;
});
document.getElementById('exportPDFBtn').addEventListener('click', ()=>{
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Virtual Matrix Calculator Result", 10, 10);
    doc.setFontSize(12);
    doc.text("Input Matrix:", 10, 20);
    doc.text(printMatrix(matrix), 10, 30);
    doc.text("Result / Steps:", 10, 70);
    let lines = resultContainer.textContent.split('\n');
    doc.text(lines,10,80);
    doc.save("matrix_result.pdf");
});
