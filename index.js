const requiredFields = [
  "mortgage-amount",
  "mortgage-term",
  "interest-rate",
  "mortgage-type",
];

window.addEventListener("load", main);

function validateData(data) {
  const fieldsWithError = [];

  requiredFields.forEach((fieldName) => {
    if (!data.has(fieldName) || data.get(fieldName) === "") {
      fieldsWithError.push(fieldName);
    }
  });

  return fieldsWithError;
}

function showErrGUI(fields) {
  fields.forEach((fieldName) => {
    document.querySelector("." + fieldName).classList.add("error");
  });
  switchResultPane(false);
}

function resetErrGUI(fields) {
  fields.forEach((fieldName) => {
    document.querySelector("." + fieldName).classList.remove("error");
  });
}

function switchResultPane(flag) {
  const resultPre = document.querySelector(".result.pre");
  const resultResume = document.querySelector(".result.resume");

  if (!flag) {
    resultPre.style.display = "flex";
    resultResume.style.display = "none";
  } else {
    resultPre.style.display = "none";
    resultResume.style.display = "flex";
  }
}

function showResultGUI({ monthly, total }) {
  const monthlyRepaymentValue = document.querySelector(
    ".monthly-repayment-value"
  );
  const totalValue = document.querySelector(".total-value");

  const formater = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  });

  const strMonthly = formater.format(monthly);

  const strTotal = formater.format(total);

  monthlyRepaymentValue.innerText = strMonthly;
  totalValue.innerText = strTotal;

  switchResultPane(true);
}

function submitHandler(e) {
  e.preventDefault();
  resetErrGUI(requiredFields);

  formData = new FormData(e.target);
  const data = {};
  for (let [k, v] of formData.entries()) {
    data[k] = v;
  }

  const errFields = validateData(formData);
  if (errFields.length) {
    showErrGUI(errFields);
    return;
  }

  const [monthly, total] = pvCalc(data);
  showResultGUI({ monthly, total });
}

function clearAllHandler(e) {
  switchResultPane(false);

  resetErrGUI(requiredFields);
}

function pvCalc(data) {
  let {
    "mortgage-amount": p,
    "mortgage-term": term,
    "interest-rate": rate,
    "mortgage-type": type,
  } = data;

  p = parseFloat(p);
  term = parseFloat(term);
  rate = parseFloat(rate);

  let m, total;

  switch (type) {
    case "repayment":
      const rm = rate / 100 / 12;
      const nm = term * 12;

      const a = (1 + rm) ** nm;
      const b = rm * a;
      const c = a - 1;
      m = Math.round(p * (b / c) * 100) / 100;

      total = m * (term * 12);
      break;
    case "interestonly":
      m = Math.round(p * (rate / 100 / 12) * 100) / 100;
      total = p + p * (rate / 100) * term;
      break;
    default:
      break;
  }

  return [m, total];
}

function isValidNumber(str) {
  if (str === "") return true;
  return /^(0|[1-9]\d*)((\.|,)\d*)?$/.test(str);
}

function applyValidateInput() {
  const textInputs = document.querySelectorAll("form input[type='text']");

  [...textInputs].forEach((input) => {
    input.addEventListener("input", ({ target }) => {
      if (isValidNumber(target.value)) {
        target.oldValue = target.value;
        return;
      } else {
        target.value = target.oldValue || "";
      }
    });
  });
}

function main() {
  const form = document.forms[0];
  const clearAll = document.querySelector(".clear-all");

  form.addEventListener("submit", submitHandler);
  clearAll.addEventListener("click", clearAllHandler);
  applyValidateInput();
}
