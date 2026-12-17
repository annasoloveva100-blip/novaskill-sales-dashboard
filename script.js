
"use strict";

// ==========================================
// NOVASKILL — SALES DASHBOARD
// ==========================================


// ==========================================
// 1. ВХОДЯЩИЕ ОБРАЩЕНИЯ
// ==========================================

const trafficData = {
    june: {
        label: "Июнь",
        contacts: 92,
        leads: 9
    },

    july: {
        label: "Июль",
        contacts: 127,
        leads: 14
    },

    august: {
        label: "Август",
        contacts: 176,
        leads: 18
    }
};

let currentPeriod = "august";
let currentStaffPeriod = "august";
let trafficChart = null;

const trafficCanvas = document.getElementById("trafficChart");

if (trafficCanvas && typeof Chart !== "undefined") {
    trafficChart = new Chart(trafficCanvas, {
        type: "line",

        data: {
            labels: [
                trafficData.june.label,
                trafficData.july.label,
                trafficData.august.label
            ],

            datasets: [
                {
                    label: "Тёплые контакты",
                    data: [
                        trafficData.june.contacts,
                        trafficData.july.contacts,
                        trafficData.august.contacts
                    ],
                    borderColor: "#7065e8",
                    backgroundColor: "rgba(112, 101, 232, 0.10)",
                    fill: true,
                    tension: 0.35,
                    borderWidth: 3,
                    pointRadius: 5,
                    pointHoverRadius: 7
                },

                {
                    label: "Горячие заявки",
                    data: [
                        trafficData.june.leads,
                        trafficData.july.leads,
                        trafficData.august.leads
                    ],
                    borderColor: "#20ad98",
                    backgroundColor: "rgba(32, 173, 152, 0.08)",
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#edf0f5"
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

const periodButtons = document.querySelectorAll(
    "#periodSwitch button[data-period]"
);

function updateTraffic(period) {
    const data = trafficData[period];

    if (!data) return;

    currentPeriod = period;
    currentStaffPeriod = period;

    const contactsValue = document.getElementById("contactsValue");
    const leadsValue = document.getElementById("leadsValue");

    if (contactsValue) {
        contactsValue.textContent = data.contacts;
    }

    if (leadsValue) {
        leadsValue.textContent = data.leads;
    }

    periodButtons.forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.period === period
        );
    });

    updateStaffCalculator();
}

periodButtons.forEach(button => {
    button.addEventListener("click", () => {
        updateTraffic(button.dataset.period);
    });
});

updateTraffic("august");


// ==========================================
// 2. СЦЕНАРНОЕ ПРОГНОЗИРОВАНИЕ
// ==========================================

// Условная модель роста, а не статистический прогноз.

const forecastScenarios = {
    conservative: {
        name: "Осторожный",
        growth: 0.05,
        description: "Небольшой рост при сохранении текущей динамики."
    },

    base: {
        name: "Базовый",
        growth: 0.10,
        description: "Умеренный рост при стабильной работе команды."
    },

    optimistic: {
        name: "Оптимистичный",
        growth: 0.15,
        description: "Более активный рост при улучшении обработки обращений."
    }
};

let currentForecastScenario = "base";
let forecastChart = null;

const forecastCanvas = document.getElementById("forecastChart");

if (forecastCanvas && typeof Chart !== "undefined") {
    forecastChart = new Chart(forecastCanvas, {
        type: "bar",

        data: {
            labels: [
                "Сентябрь",
                "Октябрь",
                "Ноябрь"
            ],

            datasets: [
                {
                    label: "Прогноз обращений",
                    data: [185, 194, 204],
                    backgroundColor: [
                        "#aaa3f5",
                        "#8178ec",
                        "#6258d7"
                    ],
                    borderRadius: 8,
                    borderSkipped: false
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "#edf0f5"
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function calculateForecast(growth) {
    const lastMonth = trafficData.august.contacts;

    return [
        Math.round(lastMonth * (1 + growth)),
        Math.round(lastMonth * Math.pow(1 + growth, 2)),
        Math.round(lastMonth * Math.pow(1 + growth, 3))
    ];
}

function updateForecast(scenarioName) {
    const scenario = forecastScenarios[scenarioName];

    if (!scenario) return;

    currentForecastScenario = scenarioName;

    const values = calculateForecast(scenario.growth);

    const september = document.getElementById("forecastSeptember");
    const october = document.getElementById("forecastOctober");
    const november = document.getElementById("forecastNovember");
    const insight = document.getElementById("forecastInsight");

    if (september) {
        september.textContent = values[0];
    }

    if (october) {
        october.textContent = values[1];
    }

    if (november) {
        november.textContent = values[2];
    }

    if (insight) {
        insight.textContent =
            `${scenario.name} сценарий. ${scenario.description} ` +
            `При условном росте ${(scenario.growth * 100).toFixed(0)}% ` +
            `в месяц к ноябрю ожидается ${values[2]} обращений.`;
    }

    if (forecastChart) {
        forecastChart.data.datasets[0].data = values;
        forecastChart.update();
    }

    document.querySelectorAll("[data-scenario]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.scenario === scenarioName
        );
    });

    // Обновляем калькулятор при изменении прогноза.
    updateStaffCalculator();
}

document.querySelectorAll("[data-scenario]").forEach(button => {
    button.addEventListener("click", () => {
        updateForecast(button.dataset.scenario);
    });
});

updateForecast("base");


// ==========================================
// 3. ВОРОНКА ПРОДАЖ
// ==========================================

const funnelData = {
    warm: {
        name: "Тёплые обращения",

        stages: [
            { name: "Первичное обращение", value: 100 },
            { name: "Начали диалог", value: 64 },
            { name: "Оформили заказ или внесли деньги", value: 18 },
            { name: "Полностью оплатили за 14 дней", value: 7 }
        ]
    },

    hot: {
        name: "Горячие заявки",

        stages: [
            { name: "Первичная заявка", value: 100 },
            { name: "Начали диалог", value: 82 },
            { name: "Оформили заказ или внесли деньги", value: 61 },
            { name: "Полностью оплатили за 14 дней", value: 43 }
        ]
    }
};

const funnelSwitch = document.getElementById("funnelSwitch");
const funnelContent = document.getElementById("funnelContent");

function renderFunnel(type) {
    if (!funnelContent || !funnelData[type]) return;

    const data = funnelData[type];

    funnelContent.innerHTML = `
        <div class="funnel-description">
            ${data.name}
        </div>

        <div class="funnel-stages">

            ${data.stages.map(stage => `
                <div class="funnel-stage">

                    <div class="funnel-stage-info">
                        <span class="funnel-stage-name">
                            ${stage.name}
                        </span>

                        <strong class="funnel-stage-value">
                            ${stage.value}
                        </strong>
                    </div>

                    <div class="funnel-bar-background">
                        <div
                            class="funnel-bar"
                            style="width: ${stage.value}%"
                        ></div>
                    </div>

                    <div class="funnel-stage-percent">
                        ${stage.value}% от исходных обращений
                    </div>

                </div>
            `).join("")}

        </div>

        <div class="funnel-result">
            <span>Итоговая конверсия в покупку</span>

            <strong>
                ${data.stages[data.stages.length - 1].value}%
            </strong>
        </div>
    `;
}

if (funnelSwitch && funnelContent) {
    const funnelButtons = funnelSwitch.querySelectorAll(
        "button[data-funnel]"
    );

    function updateFunnel(type) {
        if (!funnelData[type]) return;

        renderFunnel(type);

        funnelButtons.forEach(button => {
            button.classList.toggle(
                "selected",
                button.dataset.funnel === type
            );
        });
    }

    funnelButtons.forEach(button => {
        button.addEventListener("click", () => {
            updateFunnel(button.dataset.funnel);
        });
    });

    updateFunnel("warm");
}


// ==========================================
// 4. СЦЕНАРИЙ: МЕНЕДЖЕРОВ В СМЕНЕ
// ==========================================

// 9,2 — фактический средний состав подрядчика.
// 48 часов — полезная работа в день в августе.
// 7 часов — полезная работа одного менеджера за смену.
// Для других периодов нагрузка масштабируется
// пропорционально количеству тёплых контактов.

const currentShiftManagers = 9.2;

const baseDailyWorkload = 48;
const baseContacts = trafficData.august.contacts;
const usefulHoursPerManager = 7;

const staffCalculator = document.getElementById("staffCalculator");

function formatNumber(value) {
    return Number(value).toLocaleString("ru-RU", {
        maximumFractionDigits: 1
    });
}

// Получаем поток обращений для выбранного периода.
function getStaffPeriodData(period) {
    if (trafficData[period]) {
        return {
            label: trafficData[period].label,
            contacts: trafficData[period].contacts
        };
    }

    const forecastPeriods = {
        september: {
            label: "Сентябрь",
            index: 0
        },

        october: {
            label: "Октябрь",
            index: 1
        },

        november: {
            label: "Ноябрь",
            index: 2
        }
    };

    const forecastPeriod = forecastPeriods[period];

    if (!forecastPeriod) return null;

    const scenario = forecastScenarios[currentForecastScenario];
    const forecastValues = calculateForecast(scenario.growth);

    return {
        label: forecastPeriod.label,
        contacts: forecastValues[forecastPeriod.index]
    };
}

if (staffCalculator) {
    staffCalculator.innerHTML = `
        <div class="calculator-fields">

            <div class="calculator-reference">
                <div>
                    <span>Сейчас у подрядчика в смене</span>
                    <strong>${formatNumber(currentShiftManagers)} чел.</strong>
                </div>
            </div>

            <label>Период расчёта</label>

            <div class="staff-period-switch" id="staffPeriodSwitch">
                <button type="button" data-staff-period="june">Июнь</button>
                <button type="button" data-staff-period="july">Июль</button>
                <button type="button" data-staff-period="august">Август</button>
                <button type="button" data-staff-period="september">Сентябрь</button>
                <button type="button" data-staff-period="october">Октябрь</button>
                <button type="button" data-staff-period="november">Ноябрь</button>
            </div>

            <label for="managersRange">
                Менеджеров в смене
            </label>

            <div class="staff-slider-value">
                <strong id="managersValue">7</strong>
                <span>чел.</span>
            </div>

            <input
                type="range"
                id="managersRange"
                class="staff-slider"
                min="1"
                max="15"
                step="1"
                value="7"
            >

            <div class="calculator-result" id="staffResult"
                aria-live="polite">
            </div>

            
<div class="calculator-note">

    <h3>Как рассчитывается штат</h3>

    <div class="calculator-assumptions">
        <div class="assumption-item">
            <strong>48 ч</strong>
            <span>Полезной работы в день в августе</span>
        </div>

        <div class="assumption-item">
            <strong>7 ч</strong>
            <span>Полезной работы одного менеджера за смену</span>
        </div>
    </div>

    <div class="assumption-details">
        <strong>Условия работы</strong>
        <p>
            Отдел работает 7 дней в неделю.
            Рассматриваются графики 6/1 и 5/2.
        </p>
    </div>

    <div class="assumption-details">
        <strong>Модельное допущение</strong>
        <p>
            Для других периодов трудоёмкость масштабируется
            пропорционально количеству тёплых контактов.
        </p>
    </div>

    <div class="assumption-warning">
        <strong>Ограничение расчёта</strong>
        <p>
            Дополнительный резерв на отпуска, болезни
            и пиковые дни запусков не включён.
        </p>
    </div>

</div>


        </div>
    `;

    const managersRange = document.getElementById("managersRange");

    managersRange.addEventListener("input", updateStaffCalculator);

    const staffPeriodButtons = document.querySelectorAll(
        "#staffPeriodSwitch button[data-staff-period]"
    );

    staffPeriodButtons.forEach(button => {
        button.addEventListener("click", () => {
            const period = button.dataset.staffPeriod;

            // Для исторических месяцев синхронизируем
            // основной переключатель входящих обращений.
            if (trafficData[period]) {
                updateTraffic(period);
            } else {
                currentStaffPeriod = period;
                updateStaffCalculator();
            }
        });
    });
}

function updateStaffCalculator() {
    const managersRange = document.getElementById("managersRange");
    const managersValue = document.getElementById("managersValue");
    const staffResult = document.getElementById("staffResult");

    if (!managersRange || !managersValue || !staffResult) return;

    const managers = Number(managersRange.value);

    if (!Number.isFinite(managers) || managers <= 0) return;

    const periodData = getStaffPeriodData(currentStaffPeriod);

    if (!periodData) return;

    const contacts = periodData.contacts;

    // Пересчитываем полезные часы пропорционально потоку.
    const dailyWorkload =
        baseDailyWorkload * (contacts / baseContacts);

    // Определяем необходимое число менеджеров в смене.
    const requiredShiftManagers = Math.ceil(
        dailyWorkload / usefulHoursPerManager
    );

    // Общая недельная трудоёмкость.
    const weeklyWorkload = dailyWorkload * 7;

    // Общий штат при разных графиках.
    // 6/1 — сотрудник работает 6 смен в неделю.
    // 5/2 — сотрудник работает 5 смен в неделю.
    const staffForSixShifts = Math.ceil(
        weeklyWorkload / (usefulHoursPerManager * 6)
    );

    const staffForFiveShifts = Math.ceil(
        weeklyWorkload / (usefulHoursPerManager * 5)
    );

    // Нагрузка на одного выбранного менеджера.
    const workload = contacts / managers;

    let status;
    let statusDescription;

    if (managers < requiredShiftManagers) {
        status = "Дефицит";
        statusDescription =
            `Не хватает ${requiredShiftManagers - managers} менеджеров.`;
    } else if (managers > requiredShiftManagers) {
        status = "Резерв";
        statusDescription =
            `На ${managers - requiredShiftManagers} менеджера больше потребности.`;
    } else {
        status = "Баланс";
        statusDescription =
            "Количество менеджеров соответствует потребности.";
    }

    managersValue.textContent = formatNumber(managers);

    // Обновляем выбранный период.
    document.querySelectorAll(
        "#staffPeriodSwitch button[data-staff-period]"
    ).forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.staffPeriod === currentStaffPeriod
        );
    });

    staffResult.innerHTML = `
        <div class="calculator-reference">
            <div>
                <span>Расчётная потребность в смене</span>
                <strong>${requiredShiftManagers} чел.</strong>
            </div>
        </div>

        <div class="calculator-result-main">
            <span>Контактов на менеджера в день</span>
            <strong>${formatNumber(workload)}</strong>
        </div>

        <div class="calculator-status">
            <span>Статус сценария</span>
            <strong>${status}</strong>
        </div>

        <p>${statusDescription}</p>

        <p>
            ${periodData.label}: ${contacts} тёплых контактов в день.
        </p>

        <div class="calculator-extra">
            <strong>Ориентировочный общий штат</strong>

            <div>
                <span>График 6/1</span>
                <strong>${staffForSixShifts} чел.</strong>
            </div>

            <div>
                <span>График 5/2</span>
                <strong>${staffForFiveShifts} чел.</strong>
            </div>
        </div>
    `;
}

// Показываем результат сразу.
updateStaffCalculator();


// ==========================================
// 5. РЕКОМЕНДАЦИЯ
// ==========================================

const recommendationButton = document.getElementById(
    "recommendationButton"
);

const recommendationModal = document.getElementById(
    "recommendationModal"
);

const closeModal = document.getElementById("closeModal");

const recommendationText = document.getElementById(
    "recommendationText"
);

function showRecommendationModal() {
    if (!recommendationModal) return;

    
if (recommendationText) {
    recommendationText.innerHTML = `
        <div class="recommendation-block">
            <h3>1. Текущая ситуация</h3>

            <p>
                Поток тёплых контактов вырос с
                <strong>92 до 176 в день (+91,3%)</strong>.
                При этом медиана первого ответа составляет
                <strong>8 ч 40 мин</strong>, а за первые
                15 минут получают ответ только
                <strong>6% обращений</strong>.
            </p>
        </div>

        <div class="recommendation-block">
            <h3>2. Потребность в команде</h3>

            <div class="recommendation-stats">
                <div class="recommendation-stat">
                    <strong>7</strong>
                    <span>менеджеров в смене</span>
                </div>

                <div class="recommendation-stat">
                    <strong>8–10</strong>
                    <span>сотрудников в штате</span>
                </div>
            </div>

            <p class="recommendation-note">
                8 человек при графике 6/1, 10 — при 5/2.
                Без дополнительного резерва на отпуска,
                болезни и пиковые дни.
            </p>
        </div>

        <div class="recommendation-block">
            <h3>3. Рекомендуемое решение</h3>

            <div class="recommendation-decision">
                Гибридная модель
            </div>

            <p>
                Не отказываться от аутсорсинга одномоментно.
                Сохранить подрядчика на переходном этапе
                и постепенно сформировать собственную команду
                для обработки ключевых заявок.
            </p>

            <p>
                После пилотного периода сравнить
                <strong>скорость ответа, конверсию и затраты</strong>
                двух моделей.
            </p>
        </div>
    `;
}


    recommendationModal.classList.remove("hidden");
    recommendationModal.classList.add("active");
    recommendationModal.style.display = "flex";
}

function hideRecommendationModal() {
    if (!recommendationModal) return;

    recommendationModal.classList.remove("active");
    recommendationModal.classList.add("hidden");
    recommendationModal.style.display = "none";
}

if (recommendationButton) {
    recommendationButton.addEventListener(
        "click",
        showRecommendationModal
    );
}

if (closeModal) {
    closeModal.addEventListener(
        "click",
        hideRecommendationModal
    );
}

if (recommendationModal) {
    recommendationModal.addEventListener("click", event => {
        if (event.target === recommendationModal) {
            hideRecommendationModal();
        }
    });
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        hideRecommendationModal();
    }
});


// ==========================================
// 6. НАВИГАЦИЯ
// ==========================================

const sidebarLinks = document.querySelectorAll(
    ".sidebar a[href^='#']"
);

const pageSections = Array.from(sidebarLinks)
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

// Переход к разделу при нажатии на пункт меню.
sidebarLinks.forEach(link => {
    link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");
        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});

// Подсветка текущего раздела при прокрутке.
if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
        entries => {
            const visibleSections = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

            if (visibleSections.length === 0) return;

            const activeId = visibleSections[0].target.id;

            sidebarLinks.forEach(link => {
                const isActive =
                    link.getAttribute("href") === `#${activeId}`;

                link.classList.toggle("active", isActive);
            });
        },
        {
            root: null,
            rootMargin: "-15% 0px -65% 0px",
            threshold: [0, 0.1, 0.25, 0.5]
        }
    );

    pageSections.forEach(section => {
        sectionObserver.observe(section);
    });
}


// ==========================================
// 7. ЗАВЕРШЕНИЕ ЗАГРУЗКИ
// ==========================================

console.log("NovaSkill Dashboard загружен!");
