const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const keysEl = document.querySelector(".keys");

let expression = "";
let justEvaluated = false;

const numberRegex = /(\d+\.?\d*|\.\d+)$/;

function toDisplay(input) {
  if (!input) return "";
  return input.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");
}

function isOperator(char) {
  return ["+", "-", "*", "/"].includes(char);
}

function lastNumber() {
  const match = expression.match(numberRegex);
  return match ? match[0] : "";
}

function canAppendDecimal() {
  const ln = lastNumber();
  return !ln.includes(".");
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    return "錯誤";
  }

  // Avoid showing floating point noise for common operations.
  const rounded = Math.round((value + Number.EPSILON) * 1e12) / 1e12;
  return String(rounded);
}

function compute() {
  if (!expression) return "0";

  let evaluable = expression;
  if (isOperator(evaluable[evaluable.length - 1])) {
    evaluable = evaluable.slice(0, -1);
  }

  if (!evaluable) return "0";

  try {
    const value = Function(`"use strict"; return (${evaluable});`)();
    return formatResult(value);
  } catch {
    return "錯誤";
  }
}

function refresh() {
  expressionEl.textContent = toDisplay(expression);
  resultEl.textContent = compute();
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  refresh();
}

function deleteOne() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  refresh();
}

function appendNumber(num) {
  if (justEvaluated) {
    expression = "";
    justEvaluated = false;
  }
  expression += num;
  refresh();
}

function appendOperator(op) {
  if (!expression) {
    if (op === "-") {
      expression = "-";
      refresh();
    }
    return;
  }

  justEvaluated = false;

  if (isOperator(expression[expression.length - 1])) {
    expression = expression.slice(0, -1) + op;
  } else {
    expression += op;
  }
  refresh();
}

function appendDecimal() {
  if (justEvaluated) {
    expression = "0";
    justEvaluated = false;
  }

  const prev = expression[expression.length - 1];
  if (!expression || isOperator(prev)) {
    expression += "0.";
    refresh();
    return;
  }

  if (canAppendDecimal()) {
    expression += ".";
    refresh();
  }
}

function toggleSign() {
  if (!expression) {
    expression = "-";
    refresh();
    return;
  }

  const match = expression.match(numberRegex);
  if (!match) return;

  const num = match[0];
  const start = match.index ?? 0;
  const before = expression.slice(0, start);
  const prevChar = before[before.length - 1];

  if (prevChar === "-") {
    if (start - 2 < 0 || isOperator(before[start - 2])) {
      expression = before.slice(0, -1) + num;
      refresh();
      return;
    }
  }

  expression = before + "(-" + num + ")";
  refresh();
}

function applyPercent() {
  const match = expression.match(numberRegex);
  if (!match) return;

  const num = Number(match[0]);
  const start = match.index ?? 0;
  const percent = formatResult(num / 100);
  expression = expression.slice(0, start) + percent;
  refresh();
}

function evaluateExpression() {
  const value = compute();
  if (value === "錯誤") {
    resultEl.textContent = value;
    return;
  }
  expression = value;
  justEvaluated = true;
  refresh();
}

function onButtonClick(target) {
  if (!(target instanceof HTMLElement) || target.tagName !== "BUTTON") return;

  const num = target.dataset.number;
  const operator = target.dataset.operator;
  const action = target.dataset.action;

  if (num !== undefined) {
    appendNumber(num);
    return;
  }

  if (operator !== undefined) {
    appendOperator(operator);
    return;
  }

  switch (action) {
    case "clear":
      clearAll();
      break;
    case "delete":
      deleteOne();
      break;
    case "decimal":
      appendDecimal();
      break;
    case "sign":
      toggleSign();
      break;
    case "percent":
      applyPercent();
      break;
    case "equals":
      evaluateExpression();
      break;
    default:
      break;
  }
}

function onKeyDown(event) {
  const key = event.key;

  if (/^\d$/.test(key)) {
    appendNumber(key);
    return;
  }

  if (["+", "-", "*", "/"].includes(key)) {
    appendOperator(key);
    return;
  }

  if (key === ".") {
    appendDecimal();
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    evaluateExpression();
    return;
  }

  if (key === "Backspace") {
    deleteOne();
    return;
  }

  if (key === "Escape") {
    clearAll();
  }
}

keysEl.addEventListener("click", (event) => {
  onButtonClick(event.target);
});

window.addEventListener("keydown", onKeyDown);

refresh();
