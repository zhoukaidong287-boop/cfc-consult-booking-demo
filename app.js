const STORAGE_KEY = "cfcConsultBookings";

const consultants = [
  {
    level: "一级顾问",
    levelKey: "level-one",
    levelDescription: "复杂规划 / 综合方案 / 高阶咨询",
    tag: "推荐",
    members: [
      { name: "兰兰老师", experience: "10年经验", hours: "服务24126小时", specialty: "家庭导航总顾问" },
      { name: "喻老师", experience: "10年经验", hours: "服务4647小时", specialty: "投资导航总顾问" },
      { name: "大疆老师", experience: "10年经验", hours: "服务141336小时", specialty: "战略导航总顾问" }
    ]
  },
  {
    level: "二级顾问",
    levelKey: "level-two",
    levelDescription: "专项咨询 / 方案梳理 / 服务承接",
    tag: "进阶",
    members: [
      { name: "梁寓扉", experience: "1年经验", hours: "服务88小时", specialty: "个人信用板块" },
      { name: "齐春晓", experience: "1年经验", hours: "服务141小时", specialty: "房产金融板块" },
      { name: "余红梅", experience: "1年经验", hours: "服务293小时", specialty: "财税规划板块" },
      { name: "邹宇恒", experience: "1年经验", hours: "服务259小时", specialty: "产融板块" },
      { name: "夏佳", experience: "3年经验", hours: "服务3336小时", specialty: "产融板块" }
    ]
  },
  {
    level: "三级顾问",
    levelKey: "level-three",
    levelDescription: "基础咨询 / 初步沟通 / 预约跟进",
    tag: "基础",
    members: [
      { name: "符欣", experience: "1年经验", hours: "服务81小时", specialty: "企业信用板块" },
      { name: "金庭羽", experience: "1年经验", hours: "服务266小时", specialty: "理财规划板块" },
      { name: "杜宛霖", experience: "1年经验", hours: "服务66小时", specialty: "家庭企业理财板块" }
    ]
  }
];

const consultTypes = ["个人咨询", "家庭咨询", "企业咨询", "信用规划", "房产金融", "财税规划", "其他咨询"];
const timeSlots = ["09:00-10:00", "10:00-11:00", "11:00-12:00", "14:00-15:00", "15:00-16:00", "16:00-17:00", "17:00-18:00"];
const statuses = ["待确认", "已确认", "已完成", "已取消"];

document.addEventListener("DOMContentLoaded", () => {
  renderHomePage();
  initBookingPage();
  initAdminPage();
});

function getAllConsultants() {
  return consultants.flatMap((group) => group.members.map((member) => ({ ...member, level: group.level })));
}

function findConsultantByName(name) {
  return getAllConsultants().find((person) => person.name === name) || getAllConsultants()[0];
}

function normalizeHours(hours) {
  const value = String(hours || "").replace(/[^\d.]/g, "");
  const rounded = Math.round(Number(value) || 0);
  return `服务${rounded}小时`;
}

function renderHomePage() {
  const container = document.querySelector("#consultantSections");
  if (!container) return;

  container.innerHTML = consultants.map((group) => `
    <section class="level-section ${group.levelKey}">
      <div class="level-header">
        <div>
          <h2>${group.level}</h2>
          <p>${group.levelDescription}</p>
        </div>
        <span>${group.tag}</span>
      </div>
      <div class="consultant-list">
        ${group.members.map((person) => `
          <article class="consultant-card">
            <div class="level-badge" aria-hidden="true">${levelBadge(group.level)}</div>
            <div class="consultant-info">
              <div class="name-row">
                <h3>${person.name}</h3>
                <em>可预约</em>
              </div>
              <p class="specialty">${person.specialty}</p>
              <div class="meta-row">
                <span>${person.experience}</span>
                <span>${person.hours}</span>
              </div>
            </div>
            <a class="book-button" href="booking.html?consultant=${encodeURIComponent(person.name)}">预约咨询 &gt;</a>
          </article>
        `).join("")}
      </div>
    </section>
  `).join("");
}

function levelBadge(level) {
  return {
    "一级顾问": "L1",
    "二级顾问": "L2",
    "三级顾问": "L3"
  }[level] || "L";
}

function initBookingPage() {
  const form = document.querySelector("#bookingForm");
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const selectedName = params.get("consultant") || params.get("name") || "";
  const consultantSelect = document.querySelector("#consultantSelect");
  const consultTypeSelect = document.querySelector("#consultType");
  const timeSlotButtons = document.querySelector("#timeSlotButtons");
  const selectedDateText = document.querySelector("#selectedDateText");
  const nextStepButton = document.querySelector("#nextStepButton");
  const customerFormSection = document.querySelector("#customerFormSection");
  const stepMessage = document.querySelector("#stepMessage");
  let selectedDate = new Date();
  let selectedTimeSlot = "";

  consultTypeSelect.innerHTML = consultTypes.map((type) => `<option value="${type}">${type}</option>`).join("");
  consultantSelect.innerHTML = getAllConsultants().map((person) => (
    `<option value="${person.name}">${person.name}｜${person.level}｜${person.specialty}</option>`
  )).join("");

  if (selectedName && getAllConsultants().some((person) => person.name === selectedName)) {
    consultantSelect.value = selectedName;
  }

  renderBookingConsultant(findConsultantByName(consultantSelect.value));
  consultantSelect.addEventListener("change", () => {
    renderBookingConsultant(findConsultantByName(consultantSelect.value));
  });

  const renderDate = () => {
    selectedDateText.textContent = formatDate(selectedDate);
  };

  document.querySelector("#prevDate").addEventListener("click", () => {
    selectedDate.setDate(selectedDate.getDate() - 1);
    renderDate();
  });

  document.querySelector("#nextDate").addEventListener("click", () => {
    selectedDate.setDate(selectedDate.getDate() + 1);
    renderDate();
  });

  timeSlotButtons.innerHTML = timeSlots.map((slot) => (
    `<button type="button" data-time-slot="${slot}">${slot}</button>`
  )).join("");

  timeSlotButtons.addEventListener("click", (event) => {
    const button = event.target.closest("[data-time-slot]");
    if (!button) return;
    selectedTimeSlot = button.dataset.timeSlot;
    [...timeSlotButtons.querySelectorAll("button")].forEach((item) => {
      item.classList.toggle("active", item === button);
    });
    hideFormMessage(stepMessage);
  });

  nextStepButton.addEventListener("click", () => {
    if (!selectedTimeSlot) {
      showFormMessage(stepMessage, "请选择预约时间段", "error");
      return;
    }
    customerFormSection.hidden = false;
    hideFormMessage(stepMessage);
    customerFormSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitBooking(form, {
      bookingDate: formatDate(selectedDate),
      timeSlot: selectedTimeSlot,
      consultant: findConsultantByName(consultantSelect.value)
    });
  });

  renderDate();
}

function renderBookingConsultant(person) {
  const features = {
    "一级顾问": ["综合规划方案", "家庭资产结构梳理", "高阶咨询服务"],
    "二级顾问": ["专项问题咨询", "方案梳理建议", "服务承接跟进"],
    "三级顾问": ["基础需求沟通", "资料整理协助", "预约跟进服务"]
  }[person.level] || [];

  document.querySelector("#detailConsultantName").textContent = person.name;
  document.querySelector("#detailConsultantLevel").textContent = person.level;
  document.querySelector("#detailConsultantSpecialty").textContent = person.specialty;
  document.querySelector("#detailLevelBadge").textContent = levelBadge(person.level);
  document.querySelector("#detailKeywords").innerHTML = features.slice(0, 3).map((item) => `<span>${item}</span>`).join("");
  document.querySelector("#infoConsultantName").textContent = person.name;
  document.querySelector("#infoConsultantLevel").textContent = person.level;
  document.querySelector("#infoExperience").textContent = person.experience;
  document.querySelector("#infoHours").textContent = normalizeHours(person.hours);
  document.querySelector("#infoSpecialty").textContent = person.specialty;
  document.querySelector("#featureTags").innerHTML = features.map((item) => `<span>${item}</span>`).join("");
}

function submitBooking(form, bookingState = {}) {
  const message = document.querySelector("#formMessage");
  const formData = new FormData(form);
  const customerName = String(formData.get("customerName") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const bookingDate = bookingState.bookingDate || String(formData.get("bookingDate") || "").trim();
  const timeSlot = bookingState.timeSlot || String(formData.get("timeSlot") || "").trim();
  const consultant = bookingState.consultant || findConsultantByName(String(formData.get("consultantName") || ""));

  if (!customerName || !phone || !bookingDate || !timeSlot) {
    showFormMessage(message, "请填写客户姓名、手机号、预约日期和预约时间段", "error");
    return;
  }

  if (!/^\d{11}$/.test(phone)) {
    showFormMessage(message, "手机号必须是 11 位数字", "error");
    return;
  }

  const appointment = {
    id: `CFC-${Date.now()}`,
    customerName,
    phone,
    consultType: String(formData.get("consultType") || "个人咨询"),
    consultantName: consultant.name,
    consultantLevel: consultant.level,
    consultantRole: consultant.specialty,
    bookingDate,
    timeSlot,
    serviceMode: String(formData.get("serviceMode") || "线上服务"),
    remark: String(formData.get("remark") || "").trim(),
    status: "待确认",
    createdAt: formatDateTime(new Date())
  };

  const appointments = readAppointments();
  appointments.unshift(appointment);
  saveAppointments(appointments);

  showFormMessage(message, "预约已提交，工作人员会尽快联系确认", "success");
  window.alert("预约已提交，工作人员会尽快联系确认");
  form.reset();
  const customerFormSection = document.querySelector("#customerFormSection");
  if (customerFormSection) customerFormSection.hidden = true;
}

function initAdminPage() {
  const dashboard = document.querySelector("#dashboard");
  const list = document.querySelector("#appointmentList");
  if (!dashboard || !list) return;

  let currentFilter = "全部";
  const filterButtons = [...document.querySelectorAll(".filter-button")];

  const refresh = () => {
    const appointments = readAppointments();
    renderDashboard(appointments);
    renderAppointments(appointments, currentFilter);
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.status;
      filterButtons.forEach((item) => item.classList.toggle("active", item === button));
      refresh();
    });
  });

  list.addEventListener("change", (event) => {
    const select = event.target.closest("[data-status-select]");
    if (!select) return;
    updateAppointmentStatus(select.dataset.id, select.value);
    refresh();
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-id]");
    if (!button) return;
    const confirmed = window.confirm("确认删除这条预约记录吗？删除后不可恢复。");
    if (!confirmed) return;
    deleteAppointment(button.dataset.deleteId);
    refresh();
  });

  refresh();
}

function renderDashboard(appointments) {
  const today = new Date().toISOString().slice(0, 10);
  const stats = [
    { label: "今日预约数", value: appointments.filter((item) => item.bookingDate === today).length },
    { label: "全部预约数", value: appointments.length },
    { label: "待确认", value: appointments.filter((item) => item.status === "待确认").length },
    { label: "已确认", value: appointments.filter((item) => item.status === "已确认").length },
    { label: "已完成", value: appointments.filter((item) => item.status === "已完成").length },
    { label: "已取消", value: appointments.filter((item) => item.status === "已取消").length }
  ];

  document.querySelector("#dashboard").innerHTML = stats.map((stat) => `
    <article class="stat-card">
      <span>${stat.label}</span>
      <strong>${stat.value}</strong>
    </article>
  `).join("");
}

function renderAppointments(appointments, filterStatus) {
  const list = document.querySelector("#appointmentList");
  const filtered = filterStatus === "全部"
    ? appointments
    : appointments.filter((item) => item.status === filterStatus);

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">暂无预约记录</div>`;
    return;
  }

  list.innerHTML = filtered.map((item) => `
    <article class="appointment-card">
      <div class="appointment-head">
        <div>
          <h3>${item.customerName}</h3>
          <p>${item.phone}</p>
        </div>
        <span class="status-badge ${statusClass(item.status)}">${item.status}</span>
      </div>
      <div class="detail-grid">
        <div class="detail-item"><span>顾问</span><strong>${item.consultantName}</strong></div>
        <div class="detail-item"><span>顾问等级</span><strong>${item.consultantLevel || "未记录"}</strong></div>
        <div class="detail-item"><span>咨询类型</span><strong>${item.consultType}</strong></div>
        <div class="detail-item"><span>预约日期</span><strong>${item.bookingDate}</strong></div>
        <div class="detail-item"><span>时间段</span><strong>${item.timeSlot}</strong></div>
        <div class="detail-item"><span>咨询方式</span><strong>${item.serviceMode}</strong></div>
        <div class="detail-item"><span>当前状态</span><strong>${item.status}</strong></div>
        <div class="detail-item"><span>创建时间</span><strong>${item.createdAt}</strong></div>
      </div>
      <div class="admin-actions">
        <select data-status-select data-id="${item.id}" aria-label="修改预约状态">
          ${statuses.map((status) => `<option value="${status}" ${status === item.status ? "selected" : ""}>${status}</option>`).join("")}
        </select>
        <button class="danger-button" type="button" data-delete-id="${item.id}">删除</button>
      </div>
    </article>
  `).join("");
}

function statusClass(status) {
  return {
    "待确认": "pending",
    "已确认": "confirmed",
    "已完成": "done",
    "已取消": "cancelled"
  }[status] || "pending";
}

function readAppointments() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function updateAppointmentStatus(id, status) {
  const appointments = readAppointments().map((item) => (
    item.id === id ? { ...item, status } : item
  ));
  saveAppointments(appointments);
}

function deleteAppointment(id) {
  saveAppointments(readAppointments().filter((item) => item.id !== id));
}

function showFormMessage(element, text, type) {
  element.textContent = text;
  element.className = `form-message show ${type}`;
}

function hideFormMessage(element) {
  element.textContent = "";
  element.className = "form-message";
}

function formatDate(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDateTime(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
