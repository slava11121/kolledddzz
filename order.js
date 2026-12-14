// defer-скрипт №1 выполняется после разбора HTML, до DOMContentLoaded.
console.log('1. order.js (первый defer)');
document.addEventListener('DOMContentLoaded', () => console.log('3. DOMContentLoaded'));
window.addEventListener('load', () => console.log('4. window.load'));
