/*jslint browser */
"use strict";

// Адрес формы на сервисе formcarry.com (замените YOUR_FORM_ID на свой).
const FORM_URL = "https://formcarry.com/s/YOUR_FORM_ID";
const STORAGE_KEY = "feedbackForm";
const POPUP_HASH = "#feedback";
const FIELDS = ["fio", "email", "phone", "organization", "message"];

// Показываем сообщение пользователю (type: "success" или "error").
function showMessage(text, type) {
  const message = document.getElementById("form-message");
  message.textContent = text;
  message.className = "form-message " + type;
}

// Сохраняем введенные значения в LocalStorage.
function saveData() {
  const form = document.getElementById("feedback-form");
  const data = {};
  FIELDS.forEach(function (name) {
    data[name] = form.elements[name].value;
  });
  data.agreement = form.elements.agreement.checked;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Восстанавливаем ранее введенные значения из LocalStorage.
function restoreData() {
  const form = document.getElementById("feedback-form");
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    return;
  }
  const data = JSON.parse(stored);
  FIELDS.forEach(function (name) {
    if (data[name] !== undefined) {
      form.elements[name].value = data[name];
    }
  });
  form.elements.agreement.checked = data.agreement === true;
}

// Показываем и скрываем попап (без изменения URL).
function showPopup() {
  const popup = document.getElementById("popup");
  popup.hidden = false;
  document.getElementById("form-message").textContent = "";
  document.getElementsByName("fio")[0].focus();
}

function hidePopup() {
  document.getElementById("popup").hidden = true;
}

// Открываем форму: меняем URL с помощью History API.
function openForm() {
  if (window.location.hash !== POPUP_HASH) {
    history.pushState({popup: true}, "", POPUP_HASH);
  }
  showPopup();
}

// Закрываем форму: возвращаемся назад по истории.
function closeForm() {
  if (history.state !== null && history.state.popup) {
    history.back();
  } else {
    history.replaceState(null, "", window.location.pathname);
    hidePopup();
  }
}

// Отправляем данные формы на сервер без перезагрузки страницы.
function sendForm(event) {
  event.preventDefault();

  const form = document.getElementById("feedback-form");
  const button = document.getElementById("send-button");
  const data = {};
  FIELDS.forEach(function (name) {
    data[name] = form.elements[name].value;
  });

  button.disabled = true;
  showMessage("Отправка...", "success");

  fetch(FORM_URL, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("Ошибка сервера: " + response.status);
    }
    return response.json();
  }).then(function () {
    // После успешной отправки очищаем форму и сохраненные данные.
    localStorage.removeItem(STORAGE_KEY);
    form.reset();
    showMessage("Сообщение успешно отправлено. Спасибо!", "success");
  }).catch(function () {
    showMessage("Не удалось отправить сообщение. Попробуйте позже.", "error");
  }).finally(function () {
    button.disabled = false;
  });
}

window.addEventListener("DOMContentLoaded", function () {
  restoreData();

  // Если страницу открыли по ссылке с #feedback, сразу показываем форму.
  if (window.location.hash === POPUP_HASH) {
    showPopup();
  }

  document.getElementById("open-form").addEventListener("click", openForm);
  document.getElementById("close-form").addEventListener("click", closeForm);

  // Клик по затемненному фону закрывает форму.
  document.getElementById("popup").addEventListener("click", function (event) {
    if (event.target === event.currentTarget) {
      closeForm();
    }
  });

  // Клавиша Escape закрывает форму.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !document.getElementById("popup").hidden) {
      closeForm();
    }
  });

  // Кнопки «Назад» и «Вперед» в браузере.
  window.addEventListener("popstate", function () {
    if (window.location.hash === POPUP_HASH) {
      showPopup();
    } else {
      hidePopup();
    }
  });

  // Сохраняем значения при каждом изменении полей.
  const form = document.getElementById("feedback-form");
  form.addEventListener("input", saveData);
  form.addEventListener("change", saveData);
  form.addEventListener("submit", sendForm);
});
