/*jslint browser */
/*global $ */

// Функция внутри $(document).ready() срабатывает после загрузки DOM.
$(document).ready(function () {
  "use strict";

  const track = $("#slider-track");
  const total = track.children(".slide").length;
  const dots = $("#pager-dots");
  const pagerText = $("#pager-text");
  let page = 0;

  // Сколько изображений помещается на экране (как в CSS: на смартфонах одно).
  function getPerView() {
    return (
      window.matchMedia("(max-width: 600px)").matches
      ? 1
      : 3
    );
  }

  // Количество страниц галереи.
  function getPageCount() {
    return Math.ceil(total / getPerView());
  }

  // Показываем страницу галереи с номером newPage (с зацикливанием).
  function showPage(newPage) {
    const perView = getPerView();
    const count = getPageCount();
    page = ((newPage % count) + count) % count;

    // Последняя страница может быть неполной, поэтому не уходим дальше края.
    const index = Math.min(page * perView, total - perView);
    const offset = index * (100 / perView);
    track.css("transform", "translateX(-" + offset + "%)");

    // Обновляем пейджер.
    dots.children("button").removeClass("active");
    dots.children("button").eq(page).addClass("active");
    pagerText.text("Страница " + (page + 1) + " из " + count);
  }

  // Создаем кнопки-точки пейджера.
  function buildPager() {
    const count = getPageCount();
    dots.empty();
    Array.from({length: count}).forEach(function (ignore, i) {
      const dot = $("<button type=\"button\"></button>");
      dot.attr("aria-label", "Страница " + (i + 1));
      dot.click(function () {
        showPage(i);
      });
      dots.append(dot);
    });
  }

  // Обработчики кликов по стрелкам.
  $("#slider-prev").click(function () {
    showPage(page - 1);
  });

  $("#slider-next").click(function () {
    showPage(page + 1);
  });

  // При смене размера окна число страниц может измениться.
  $(window).resize(function () {
    buildPager();
    showPage(Math.min(page, getPageCount() - 1));
  });

  buildPager();
  showPage(0);
});
