document.addEventListener('DOMContentLoaded', () => {
  const expenseForm = document.getElementById('expenseForm');
  const expenseList = document.getElementById('expenseList');
  const monthlyTotal = document.getElementById('monthlyTotal');
  const monthFilter = document.getElementById('monthFilter');
  let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

  // Establecer fecha actual por defecto
  document.getElementById('date').value = new Date().toISOString().split('T')[0];

  // Actualizar meses disponibles en el filtro
  updateMonthFilter();

  // Mostrar gastos iniciales
  renderExpenses();

  // Manejar el envío del formulario
  expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value;
    const date = document.getElementById('date').value;

    const expense = {
      id: Date.now(),
      amount: type === 'shared' ? amount / 2 : amount, // Dividir si es compartido
      originalAmount: amount,
      type,
      description,
      date,
    };

    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    renderExpenses();
    expenseForm.reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
  });

  // Actualizar el filtro de meses
  function updateMonthFilter() {
    const months = [...new Set(expenses.map(exp => exp.date.slice(0, 7)))];
    monthFilter.innerHTML = '<option value="">Seleccionar mes</option>';
    months.forEach(month => {
      const option = document.createElement('option');
      option.value = month;
      option.textContent = new Date(month + '-01').toLocaleString('es-ES', { month: 'long', year: 'numeric' });
      monthFilter.appendChild(option);
    });
  }

  // Renderizar la lista de gastos y el total mensual
  function renderExpenses() {
    const selectedMonth = monthFilter.value;
    const filteredExpenses = selectedMonth
      ? expenses.filter(exp => exp.date.startsWith(selectedMonth))
      : expenses;

    // Calcular el total mensual
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    monthlyTotal.textContent = total.toFixed(2) + ' €';

    // Mostrar lista de gastos
    expenseList.innerHTML = '';
    filteredExpenses.forEach(exp => {
      const li = document.createElement('li');
      li.className = 'py-2';
      li.innerHTML = `
        <div class="flex justify-between">
          <div>
            <span class="font-medium">${exp.description}</span><br>
            <span class="text-sm text-gray-600">${exp.date} | ${exp.type === 'shared' ? 'Compartido (tu parte)' : 'Personal'}</span>
          </div>
          <div class="text-right">
            <span class="font-bold">${exp.amount.toFixed(2)} €</span><br>
            ${exp.type === 'shared' ? `<span class="text-sm text-gray-600">Total: ${exp.originalAmount.toFixed(2)} €</span>` : ''}
          </div>
        </div>
      `;
      expenseList.appendChild(li);
    });
  }

  // Actualizar gastos al cambiar el filtro de mes
  monthFilter.addEventListener('change', () => {
    renderExpenses();
  });
});

// Registrar el Service Worker para funcionalidad offline
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js');
}