/*jslint browser, this */
"use strict";

// Цены хранятся в тыс. руб.
function getPrices() {
  return {
    prodTypes: [70, 150, 40],
    prodOptions: {
      option1: 0,
      option2: 30,
      option3: 80
    },
    prodProperties: {
      prop1: 5
    }
  };
}

function updatePrice() {
  const prices = getPrices();
  const result = document.getElementById("result");

  // Проверяем количество: только целое неотрицательное число.
  const quantityField = document.getElementById("quantity");
  const quantityText = quantityField.value.trim();
  const isNumber = (/^[0-9]+$/).test(quantityText);

  // Находим выбранный тип товара (радиокнопки).
  const typeRadio = document.querySelector("input[name=prodType]:checked");
  const type = typeRadio ? parseInt(typeRadio.value, 10) : 0;

  // Скрываем или показываем селект (опции только у 2 типа).
  const optionsBlock = document.getElementById("options-block");
  optionsBlock.style.display = (type === 2
    ? "block"
    : "none");

  // Скрываем или показываем чекбокс (свойство только у 3 типа).
  const propsBlock = document.getElementById("properties-block");
  propsBlock.style.display = (type === 3
    ? "block"
    : "none");

  if (!isNumber) {
    result.textContent = "Введите корректное количество (целое число).";
    return;
  }

  let price = 0;
  const priceIndex = type - 1;
  if (priceIndex >= 0) {
    price = prices.prodTypes[priceIndex];
  }

  // Опция из селекта учитывается только для второго типа.
  if (type === 2) {
    const select = document.getElementById("options");
    const optionPrice = prices.prodOptions[select.value];
    if (optionPrice !== undefined) {
      price += optionPrice;
    }
  }

  // Свойство из чекбокса учитывается только для третьего типа.
  if (type === 3) {
    const checkboxes = document.querySelectorAll("#properties-block input");
    checkboxes.forEach(function (checkbox) {
      if (checkbox.checked) {
        const propPrice = prices.prodProperties[checkbox.name];
        if (propPrice !== undefined) {
          price += propPrice;
        }
      }
    });
  }

  const total = price * parseInt(quantityText, 10);
  result.textContent = "Стоимость заказа: " + total + " тыс. руб.";
}

window.addEventListener("DOMContentLoaded", function () {
  // Не даем форме перезагружать страницу.
  const form = document.getElementById("calc-form");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  // Обработчик изменения количества.
  const quantity = document.getElementById("quantity");
  quantity.addEventListener("input", updatePrice);

  // Обработчики радиокнопок (тип товара).
  const radios = document.getElementsByName("prodType");
  radios.forEach(function (radio) {
    radio.addEventListener("change", updatePrice);
  });

  // Обработчик селекта (опции).
  const select = document.getElementById("options");
  select.addEventListener("change", updatePrice);

  // Обработчик чекбокса (свойство).
  const checkboxes = document.querySelectorAll("#properties-block input");
  checkboxes.forEach(function (checkbox) {
    checkbox.addEventListener("change", updatePrice);
  });

  updatePrice();
});
