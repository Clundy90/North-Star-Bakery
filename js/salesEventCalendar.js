// Index weekdays Monday-zero is the closed day, then Tuesday through
// Sunday use one through six for their specials.
const weeklySales = {
  1: {
    title: "20% Off Artisan Breads",
    description:
      "Start the week with 20% off any artisan loaf, including our Signature Country Rye.",
    category: "breads",
    badge: "Breads",
    requestType: "pre-order",
  },
  2: {
    title: "25% Off Morning Pastries",
    description:
      "Midweek treat: take 25% off croissants, danishes, hand pies, and brioche rolls all day.",
    category: "pastries",
    badge: "Pastries",
    requestType: "pre-order",
  },
  3: {
    title: "$3 Off Dozen Cookies",
    description:
      "Pick up an Assorted Dozen Cookies for $11.99 (normally $14.99).",
    category: "sweets",
    badge: "Sweets",
    requestType: "pre-order",
  },
  4: {
    title: "$1 Off Any Pastry",
    description: "Take $1 off any morning pastry while supplies last.",
    category: "pastries",
    badge: "Pastries",
    requestType: "pre-order",
  },
  5: {
    title: "$1 Off Country Rye",
    description:
      "Enjoy $1 off our Signature Country Rye loaf ($7.50 instead of $8.50).",
    category: "breads",
    badge: "Breads",
    requestType: "pre-order",
  },
  6: {
    title: "10% Off Cake Pre-Orders",
    description:
      "Submit a celebration cake inquiry on Sunday for 10% off your order.",
    category: "sweets",
    badge: "Sweets",
    requestType: "pre-order",
  },
};

// Format calendar dates consistently for headings, event details, and links.
function formatCalendarDate(date, options) {
  return new Intl.DateTimeFormat("en-US", options).format(date);
}

// Convert JavaScript's Sunday-first weekday number to a Monday-first index:
// Monday is zero, Tuesday one, and Sunday six.
function getMondayFirstDayIndex(date) {
  return (date.getDay() + 6) % 7;
}

// Build a local YYYY-MM-DD value without converting through UTC, which can
// otherwise shift a selected date in some time zones.
function formatLocalIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Find the first sale matching a category, starting today in the current
// month and wrapping to the start if that category's last sale has passed.
function getFirstMatchingSaleDate(year, month, category) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === year && today.getMonth() === month;
  const startDay = isCurrentMonth ? today.getDate() : 1;

  for (let offset = 0; offset < daysInMonth; offset += 1) {
    const day = ((startDay - 1 + offset) % daysInMonth) + 1;
    const date = new Date(year, month, day);
    const sale = weeklySales[getMondayFirstDayIndex(date)];
    if (sale && (category === "all" || sale.category === category)) {
      return date;
    }
  }
  return new Date(year, month, startDay);
}

// Find the calendar controls, initialize month state, render the dates, and
// connect date and month navigation to the page's event details.
function initializeSalesCalendar() {
  const calendar = document.querySelector("#sales-calendar");
  if (!calendar) {
    return;
  }

  const monthHeading = calendar.querySelector(".calendar-month");
  const daysGrid = calendar.querySelector(".calendar-days");
  const eventDate = calendar.querySelector(".event-date");
  const eventBadge = calendar.querySelector(".event-badge");
  const eventTitle = calendar.querySelector(".event-title");
  const eventDescription = calendar.querySelector(".event-description");
  const inquiryLink = calendar.querySelector(".sales-inquiry-link");
  const filterSummary = calendar.querySelector(".calendar-filter-summary");
  const filterButtons = calendar.querySelectorAll("[data-sale-filter]");
  const today = new Date();
  const state = {
    year: today.getFullYear(),
    month: today.getMonth(),
    selectedDay: today.getDate(),
    activeCategory: "all",
  };

  // Reflect the active category in the filter controls' accessible states.
  function updateFilterButtons() {
    filterButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.saleFilter === state.activeCategory),
      );
    });
  }

  // Count sale dates in the displayed month and announce either the total
  // daily specials or the active category's matching count.
  function updateFilterSummary() {
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
    const matchingSaleCount = Array.from(
      { length: daysInMonth },
      (_, index) => {
        const sale =
          weeklySales[
            getMondayFirstDayIndex(new Date(state.year, state.month, index + 1))
          ];
        return (
          sale &&
          (state.activeCategory === "all" ||
            sale.category === state.activeCategory)
        );
      },
    ).filter(Boolean).length;
    const monthName = formatCalendarDate(new Date(state.year, state.month, 1), {
      month: "long",
      year: "numeric",
    });
    if (state.activeCategory === "all") {
      filterSummary.textContent = `${matchingSaleCount} daily specials in ${monthName} (closed Mondays).`;
      return;
    }

    const specialLabel = matchingSaleCount === 1 ? "special" : "specials";
    filterSummary.textContent = `${matchingSaleCount} matching ${specialLabel} in ${monthName}.`;
  }

  // Update the selected-day styling and event details; Monday is a closure,
  // unscheduled days show a fallback, and sale days expose an inquiry link.
  function showSelectedDate(day) {
    state.selectedDay = day;
    const selectedDate = new Date(state.year, state.month, day);
    const weekdayIndex = getMondayFirstDayIndex(selectedDate);
    const sale = weeklySales[weekdayIndex];

    // Keep visual selection and the accessible pressed state in sync.
    daysGrid.querySelectorAll(".calendar-day").forEach((button) => {
      const selected = Number(button.dataset.day) === day;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
    });

    eventDate.textContent = formatCalendarDate(selectedDate, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    // Hide any previous category label before handling closures or sales.
    eventBadge.hidden = true;
    eventBadge.textContent = "";

    // The bakery is closed on Mondays, so there is no special to inquire about.
    if (weekdayIndex === 0) {
      eventTitle.textContent = "Closed Mondays";
      eventDescription.textContent =
        "Our ovens rest on Mondays. Visit us Tuesday–Sunday from 6:30 AM–4:00 PM.";
      inquiryLink.hidden = true;
      return;
    }

    // Other days without a configured special retain the general fallback.
    if (!sale) {
      eventTitle.textContent = "No scheduled special";
      eventDescription.textContent =
        "We don’t have a weekly sale listed for this day. Visit us for the full selection of fresh bakes.";
      inquiryLink.hidden = true;
      return;
    }

    eventTitle.textContent = sale.title;
    eventDescription.textContent = sale.description;
    eventBadge.textContent = sale.badge;
    eventBadge.hidden = false;
    const inquiryParams = new URLSearchParams({
      sale: sale.title,
      date: formatCalendarDate(selectedDate, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      isoDate: formatLocalIsoDate(selectedDate),
      type: sale.requestType,
    });
    inquiryLink.href = `contact.html?${inquiryParams.toString()}`;
    inquiryLink.hidden = false;
  }

  // Rebuild the month grid, including weekday alignment, special indicators,
  // today's marker, and the details for the currently selected date.
  function renderCalendar() {
    const firstOfMonth = new Date(state.year, state.month, 1);
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
    const leadingBlanks = getMondayFirstDayIndex(firstOfMonth);

    monthHeading.textContent = formatCalendarDate(firstOfMonth, {
      month: "long",
      year: "numeric",
    });
    updateFilterButtons();
    updateFilterSummary();
    daysGrid.replaceChildren();

    // Add non-interactive cells so day numbers align with their weekdays.
    for (let blank = 0; blank < leadingBlanks; blank += 1) {
      const spacer = document.createElement("span");
      spacer.className = "calendar-empty";
      spacer.setAttribute("aria-hidden", "true");
      daysGrid.append(spacer);
    }

    // Create one accessible button per date and mark days with specials.
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(state.year, state.month, day);
      const weekdayIndex = getMondayFirstDayIndex(date);
      const sale = weeklySales[weekdayIndex];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.dataset.day = String(day);
      button.setAttribute("aria-pressed", "false");
      const isClosed = weekdayIndex === 0;
      // Apply match and dimming cues only while a category filter is active.
      const hasActiveFilter = state.activeCategory !== "all";
      const isMatch =
        hasActiveFilter &&
        Boolean(sale) &&
        sale.category === state.activeCategory;
      button.classList.toggle("is-closed", isClosed);
      button.classList.toggle("is-match", isMatch);
      button.classList.toggle("is-dimmed", hasActiveFilter && !isMatch);
      const saleDescription = sale
        ? `, ${sale.title}`
        : isClosed
          ? ", Closed Mondays"
          : "";
      button.setAttribute(
        "aria-label",
        `${formatCalendarDate(date, {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}${saleDescription}`,
      );

      const dayNumber = document.createElement("span");
      dayNumber.textContent = String(day);
      button.append(dayNumber);

      if (sale) {
        button.classList.add("has-event");
        const indicator = document.createElement("span");
        indicator.className = "calendar-sale-dot";
        indicator.setAttribute("aria-hidden", "true");
        button.append(indicator);
      }

      const isToday =
        date.getFullYear() === today.getFullYear() &&
        date.getMonth() === today.getMonth() &&
        date.getDate() === today.getDate();
      if (isToday) {
        button.classList.add("is-today");
      }
      daysGrid.append(button);
    }

    showSelectedDate(state.selectedDay);
  }

  // Delegate calendar interactions: select dates, apply sale filters, return
  // to today, or navigate months while preserving the active category.
  calendar.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const dayButton = target.closest(".calendar-day");
    if (dayButton) {
      showSelectedDate(Number(dayButton.dataset.day));
      return;
    }

    const filterButton = target.closest("[data-sale-filter]");
    if (filterButton) {
      state.activeCategory = filterButton.dataset.saleFilter;
      state.selectedDay = getFirstMatchingSaleDate(
        state.year,
        state.month,
        state.activeCategory,
      ).getDate();
      renderCalendar();
      return;
    }

    if (target.closest("[data-calendar-today]")) {
      state.year = today.getFullYear();
      state.month = today.getMonth();
      state.selectedDay = today.getDate();
      state.activeCategory = "all";
      renderCalendar();
      return;
    }

    const monthButton = target.closest("[data-calendar-step]");
    if (monthButton) {
      state.month += Number(monthButton.dataset.calendarStep);
      const changedMonth = new Date(state.year, state.month, 1);
      state.year = changedMonth.getFullYear();
      state.month = changedMonth.getMonth();
      state.selectedDay = getFirstMatchingSaleDate(
        state.year,
        state.month,
        state.activeCategory,
      ).getDate();
      renderCalendar();
    }
  });

  // Render the current month with today's date selected and all deals visible.
  renderCalendar();
}
