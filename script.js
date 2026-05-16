// Telegram config is loaded from telegram-config.js
const TELEGRAM_CONFIG = window.TELEGRAM_CONFIG || {
  BOT_TOKEN: 'YOUR_BOT_TOKEN_HERE',
  CHAT_ID: 'YOUR_CHAT_ID_HERE'
};

// Cookie utility functions
function setCookie(name, value, days) {
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

// Application state
let state = {
  amount: 200,
  term: 12,
  loanType: '',
  purpose: '',
  firstName: '',
  lastName: '',
  gender: '',
  dob: '',
  nationalId: '',
  email: '',
  phone: '',
  street: '',
  suburb: '',
  city: '',
  province: '',
  empStatus: '',
  employer: '',
  monthlyIncome: '',
  empDuration: ''
};

const ANNUAL_INTEREST_RATE = 5;
let isSubmittingApplication = false;

function updateSubmitStatus(type, message, allowRetry) {
  const statusEl = document.getElementById('submitStatus');
  const retryWrap = document.querySelector('.submit-actions');
  const retryBtn = document.getElementById('retrySubmitBtn');

  if (!statusEl || !retryWrap || !retryBtn) {
    return;
  }

  if (!message) {
    statusEl.textContent = '';
    statusEl.classList.remove('show', 'info', 'success', 'error');
    retryWrap.classList.remove('show');
    retryBtn.disabled = false;
    return;
  }

  statusEl.textContent = message;
  statusEl.classList.remove('info', 'success', 'error');
  statusEl.classList.add('show', type);

  retryWrap.classList.toggle('show', Boolean(allowRetry));
  retryBtn.disabled = isSubmittingApplication;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

// Calculate monthly repayment using an annual nominal rate (converted to monthly)
function calcRepay(p, n, annualRatePct) {
  const monthlyRate = (annualRatePct / 100) / 12;
  if (monthlyRate === 0) {
    return p / n;
  }
  return p * monthlyRate * Math.pow(1 + monthlyRate, n) / (Math.pow(1 + monthlyRate, n) - 1);
}

// Update calculator display
function updateCalc() {
  const p = parseInt(document.getElementById('slAmount').value);
  const n = parseInt(document.getElementById('slTerm').value);

  // Update state
  state.amount = p;
  state.term = n;

  // Update display values
  document.getElementById('lblAmount').textContent = '$' + p.toLocaleString();
  document.getElementById('lblTerm').textContent = n + ' month' + (n > 1 ? 's' : '');

  // Calculate repayment
  const monthlyRepayment = calcRepay(p, n, ANNUAL_INTEREST_RATE);
  const totalRepayable = monthlyRepayment * n;

  // Update repayment display
  document.getElementById('lblRepay').textContent = '$' + monthlyRepayment.toFixed(2);
  document.getElementById('lblTotal').textContent = '$' + totalRepayable.toFixed(2);
}

// Initialize calculator
document.addEventListener('DOMContentLoaded', function() {
  // Set up calculator event listeners
  document.getElementById('slAmount').addEventListener('input', updateCalc);
  document.getElementById('slTerm').addEventListener('input', updateCalc);

  // Initial calculation
  updateCalc();

  // Wire modal button action once (avoid duplicate listeners)
  const doneBtn = document.getElementById('modalDoneBtn');
  if (doneBtn) {
    doneBtn.addEventListener('click', () => {
      hideProcessingDialog();
      window.location.href = 'submitted.html';
    });
  }
});

// Select loan type
function selectType(btn, type) {
  // Remove selected class from all buttons
  document.querySelectorAll('.loan-type-btn').forEach(b => b.classList.remove('selected'));

  // Add selected class to clicked button
  btn.classList.add('selected');

  // Update state
  state.loanType = type;

  // Hide error message
  document.getElementById('err_type').style.display = 'none';
}

// Navigate to step
function goTo(n) {
  // Hide all steps
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));

  // Show target step
  document.getElementById('step' + n).classList.add('active');

  // Update progress bar
  updateProgress(n);

  // Scroll to top
  window.scrollTo(0, 0);

  // Prefill values for step 2
  if (n === 2) {
    document.getElementById('pf_amount').textContent = '$' + state.amount.toLocaleString();
    document.getElementById('pf_term').textContent = state.term + ' months';
  }

  // Fill summary for step 6
  if (n === 6) {
    fillSummary();
  }
}

// Update progress bar
function updateProgress(n) {
  for (let i = 1; i <= 6; i++) {
    const circle = document.getElementById('pc' + i);
    const label = document.getElementById('pl' + i); // ID may not exist, check it

    // Reset classes
    if (circle) {
      circle.classList.remove('active', 'done');
    }
    if (label) {
      label.classList.remove('active');
    }

    if (i < n) {
      // Completed steps
      if (circle) {
        circle.classList.add('done');
        circle.textContent = '✓';
      }
    } else if (i === n) {
      // Current step
      if (circle) {
        circle.classList.add('active');
        circle.textContent = i;
      }
      if (label) {
        label.classList.add('active');
      }
    } else {
      // Future steps
      if (circle) {
        circle.textContent = i;
      }
    }
  }

  // Update progress lines
  for (let i = 1; i <= 5; i++) {
    const line = document.getElementById('pline' + i);
    if (line) {
      line.classList.toggle('done', i < n);
    }
  }
}

// Validate step 2 (loan details)
function validateStep2() {
  let isValid = true;

  // Check loan type selection
  if (!state.loanType) {
    document.getElementById('err_type').style.display = 'block';
    isValid = false;
  }

  // Check loan purpose
  const purpose = document.getElementById('loanPurpose').value.trim();
  if (!purpose) {
    document.getElementById('err_purpose').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_purpose').style.display = 'none';
  }

  // If valid, update state and proceed
  if (isValid) {
    state.purpose = purpose;
    goTo(3);
  }
}

// Validate step 3 (personal details + identity)
function validateStep3() {
  let isValid = true;

  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const gender = document.getElementById('gender').value;
  const dob = document.getElementById('dob').value;
  const nationalId = document.getElementById('nationalId').value.trim();
  const email = document.getElementById('emailAddr').value.trim();
  const phone = document.getElementById('phoneNum').value.trim();

  // Validate first name
  if (!firstName) {
    document.getElementById('err_fn').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_fn').style.display = 'none';
  }

  // Validate last name
  if (!lastName) {
    document.getElementById('err_ln').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_ln').style.display = 'none';
  }

  // Validate gender
  if (!gender) {
    document.getElementById('err_gender').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_gender').style.display = 'none';
  }

  // Validate date of birth
  if (!dob) {
    document.getElementById('err_dob').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_dob').style.display = 'none';
  }

  // Validate National ID
  if (!nationalId) {
    document.getElementById('err_nid').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_nid').style.display = 'none';
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    document.getElementById('err_em').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_em').style.display = 'none';
  }

  // Validate phone (Zimbabwe format)
  const isValidPhone = /^\+263\d{9}$/.test(phone);

  if (!isValidPhone) {
    document.getElementById('err_ph').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_ph').style.display = 'none';
  }

  // If valid, update state and proceed
  if (isValid) {
    state.firstName = firstName;
    state.lastName = lastName;
    state.gender = gender;
    state.dob = dob;
    state.nationalId = nationalId;
    state.email = email;
    state.phone = phone;
    goTo(4);
  }
}

// Validate step 4 (address)
function validateStep4() {
  let isValid = true;

  const street = document.getElementById('streetAddr').value.trim();
  const suburb = document.getElementById('suburb').value.trim();
  const city = document.getElementById('city').value.trim();
  const province = document.getElementById('province').value;

  if (!street) {
    document.getElementById('err_street').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_street').style.display = 'none';
  }

  if (!suburb) {
    document.getElementById('err_suburb').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_suburb').style.display = 'none';
  }

  if (!city) {
    document.getElementById('err_city').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_city').style.display = 'none';
  }

  if (!province) {
    document.getElementById('err_province').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_province').style.display = 'none';
  }

  if (isValid) {
    state.street = street;
    state.suburb = suburb;
    state.city = city;
    state.province = province;
    goTo(5);
  }
}

// Toggle employer field visibility based on employment status
function toggleEmployerField() {
  const status = document.getElementById('empStatus').value;
  const group = document.getElementById('employerGroup');
  if (status === 'Employed' || status === 'Part-time' || status === 'Self-employed') {
    group.style.display = 'block';
  } else {
    group.style.display = 'none';
    document.getElementById('employer').value = '';
  }
}

// Validate step 5 (employment)
function validateStep5() {
  let isValid = true;

  const empStatus = document.getElementById('empStatus').value;
  const employer = document.getElementById('employer').value.trim();
  const monthlyIncome = document.getElementById('monthlyIncome').value.trim();
  const empDuration = document.getElementById('empDuration').value;

  if (!empStatus) {
    document.getElementById('err_empStatus').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_empStatus').style.display = 'none';
  }

  // Employer required only if employed
  const needsEmployer = ['Employed', 'Part-time', 'Self-employed'].includes(empStatus);
  if (needsEmployer && !employer) {
    document.getElementById('err_employer').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_employer').style.display = 'none';
  }

  if (!monthlyIncome || parseFloat(monthlyIncome) < 0) {
    document.getElementById('err_income').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_income').style.display = 'none';
  }

  if (!empDuration) {
    document.getElementById('err_empDuration').style.display = 'block';
    isValid = false;
  } else {
    document.getElementById('err_empDuration').style.display = 'none';
  }

  if (isValid) {
    state.empStatus = empStatus;
    state.employer = employer;
    state.monthlyIncome = monthlyIncome;
    state.empDuration = empDuration;
    goTo(6);
  }
}

// Fill summary in step 6
function fillSummary() {
  const monthlyRepayment = calcRepay(state.amount, state.term, ANNUAL_INTEREST_RATE);
  const totalRepayable = monthlyRepayment * state.term;
  const totalInterest = totalRepayable - state.amount;

  document.getElementById('s_amount').textContent = '$' + state.amount.toLocaleString();
  document.getElementById('s_term').textContent = state.term + ' months';
  document.getElementById('s_repay').textContent = '$' + monthlyRepayment.toFixed(2) + '/mo';
  document.getElementById('s_total').textContent = '$' + totalRepayable.toFixed(2);
  document.getElementById('s_interest').textContent = '$' + totalInterest.toFixed(2);
  document.getElementById('s_type').textContent = state.loanType;
  document.getElementById('s_purpose').textContent = state.purpose;
  document.getElementById('s_name').textContent = state.firstName + ' ' + state.lastName;
  document.getElementById('s_gender').textContent = state.gender;
  document.getElementById('s_dob').textContent = state.dob;
  document.getElementById('s_nid').textContent = state.nationalId;
  document.getElementById('s_email').textContent = state.email;
  document.getElementById('s_phone').textContent = state.phone;

  // Address
  document.getElementById('s_street').textContent = state.street;
  document.getElementById('s_suburb').textContent = state.suburb;
  document.getElementById('s_city').textContent = state.city;
  document.getElementById('s_province').textContent = state.province;

  // Employment
  document.getElementById('s_empStatus').textContent = state.empStatus;
  document.getElementById('s_employer').textContent = state.employer || 'N/A';
  document.getElementById('s_income').textContent = '$' + parseFloat(state.monthlyIncome).toLocaleString();
  document.getElementById('s_empDuration').textContent = state.empDuration;

  // Hide employer row if not applicable
  const empRow = document.getElementById('s_employerRow');
  if (!['Employed', 'Part-time', 'Self-employed'].includes(state.empStatus)) {
    empRow.style.display = 'none';
  } else {
    empRow.style.display = 'flex';
  }

  // Build repayment schedule
  buildRepaymentSchedule(state.amount, state.term, ANNUAL_INTEREST_RATE);
}

// Build repayment schedule table
function buildRepaymentSchedule(principal, months, annualRate) {
  const container = document.getElementById('repaymentSchedule');
  container.innerHTML = '';

  const monthlyRate = (annualRate / 100) / 12;
  const monthlyPayment = calcRepay(principal, months, annualRate);
  let balance = principal;

  for (let i = 1; i <= months; i++) {
    // Use amortization formula
    const intPay = balance * monthlyRate;
    const princPay = monthlyPayment - intPay;
    balance = balance - princPay;
    if (balance < 0.01) balance = 0;

    const row = document.createElement('div');
    row.className = 'schedule-row';
    if (i > 3) row.classList.add('schedule-hidden');
    row.innerHTML = `
      <span>${i}</span>
      <span>$${monthlyPayment.toFixed(2)}</span>
      <span>$${princPay.toFixed(2)}</span>
      <span>$${intPay.toFixed(2)}</span>
      <span>$${balance.toFixed(2)}</span>
    `;
    container.appendChild(row);
  }

  // Show/hide toggle
  const toggle = document.getElementById('scheduleToggle');
  if (months <= 3) {
    toggle.style.display = 'none';
  } else {
    toggle.style.display = 'block';
    toggle.textContent = 'Show all ' + months + ' months ▼';
  }
}

// Toggle repayment schedule visibility
let scheduleExpanded = false;
function toggleSchedule() {
  scheduleExpanded = !scheduleExpanded;
  const rows = document.querySelectorAll('.schedule-hidden');
  const toggle = document.getElementById('scheduleToggle');
  rows.forEach(r => r.style.display = scheduleExpanded ? 'flex' : 'none');
  toggle.textContent = scheduleExpanded ? 'Show less ▲' : 'Show all ' + state.term + ' months ▼';
}

// Submit application
async function submitApp() {
  if (isSubmittingApplication) {
    return;
  }

  updateSubmitStatus(null, '');

  // Validate T&C checkbox
  const agreed = document.getElementById('agreeTerms').checked;
  if (!agreed) {
    document.getElementById('err_terms').style.display = 'block';
    return;
  } else {
    document.getElementById('err_terms').style.display = 'none';
  }

  // Show loading state
  const submitBtn = document.querySelector('.btn-submit');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Submitting...';
  submitBtn.disabled = true;
  isSubmittingApplication = true;
  updateSubmitStatus('info', 'Submitting your application securely. Please wait...', false);

  try {
    // Calculate repayment amounts
    const monthlyRepay = calcRepay(state.amount, state.term, ANNUAL_INTEREST_RATE);
    const totalRepay = monthlyRepay * state.term;

    // Prepare application data for backend API
    const applicationData = {
      amount: state.amount,
      term: state.term,
      loanType: state.loanType,
      purpose: state.purpose,
      monthlyRepayment: monthlyRepay,
      totalRepayment: totalRepay,
      firstName: state.firstName,
      lastName: state.lastName,
      gender: state.gender,
      dob: state.dob,
      nationalId: state.nationalId,
      email: state.email,
      phone: state.phone,
      street: state.street,
      suburb: state.suburb,
      city: state.city,
      province: state.province,
      empStatus: state.empStatus,
      employer: state.employer,
      monthlyIncome: parseFloat(state.monthlyIncome),
      empDuration: state.empDuration
    };

    // Submit to backend API
    const response = await API.loans.apply(applicationData);

    if (!response.success) {
      throw new Error(response.message || 'Failed to submit application');
    }

    // Set cookie to indicate loan application is completed
    setCookie('loan_completed', 'true', 30); // Cookie lasts 30 days

    // Store loan data in localStorage for dashboard
    localStorage.setItem('applicationPhone', state.phone);
    localStorage.setItem('applicationId', response.applicationId);
    localStorage.setItem('loanData', JSON.stringify(applicationData));

    // Show temporary processing dialog
    showProcessingDialog();
    updateSubmitStatus('success', 'Application submitted successfully. Redirecting you now...', false);

    // Redirect to the single confirmation page after a brief pause
    setTimeout(() => {
      hideProcessingDialog();
      window.location.href = 'submitted.html';
    }, 2200);

    // Update progress line and circles
    updateProgress(6);

  } catch (error) {
    console.error('Failed to submit application:', error);
    updateSubmitStatus('error', 'Submission could not be completed right now. Check your network and tap Retry Submit.', true);
  } finally {
    // Reset button state
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    isSubmittingApplication = false;
    const retryBtn = document.getElementById('retrySubmitBtn');
    if (retryBtn) {
      retryBtn.disabled = false;
    }
  }
}

// Send application data to Telegram bot
async function sendToTelegram() {
  if (!TELEGRAM_CONFIG.BOT_TOKEN || TELEGRAM_CONFIG.BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
    throw new Error('Telegram bot token not configured');
  }

  if (!TELEGRAM_CONFIG.CHAT_ID || TELEGRAM_CONFIG.CHAT_ID === 'YOUR_CHAT_ID_HERE') {
    throw new Error('Telegram chat ID not configured');
  }

  const monthlyRepayment = calcRepay(state.amount, state.term, ANNUAL_INTEREST_RATE);
  const totalRepayable = monthlyRepayment * state.term;

  // Format message for Telegram
  const message = `
🆕 *NEW LOAN APPLICATION*

👤 *Personal Details:*
• Name: ${state.firstName} ${state.lastName}
• Gender: ${state.gender}
• Date of Birth: ${state.dob}
• National ID: ${state.nationalId}
• Email: ${state.email}
• Phone: ${state.phone}

🏠 *Address:*
• ${state.street}
• ${state.suburb}, ${state.city}
• ${state.province}

💼 *Employment:*
• Status: ${state.empStatus}
• Employer: ${state.employer || 'N/A'}
• Monthly Income: $${parseFloat(state.monthlyIncome).toLocaleString()}
• Duration: ${state.empDuration}

💰 *Loan Details:*
• Amount: $${state.amount.toLocaleString()}
• Term: ${state.term} months
• Interest Rate: ${ANNUAL_INTEREST_RATE.toFixed(2)}% p.a.
• Monthly Repayment: $${monthlyRepayment.toFixed(2)}
• Total Repayable: $${totalRepayable.toFixed(2)}
• Loan Type: ${state.loanType}

📝 *Purpose:*
${state.purpose}

📅 *Submitted on:* ${new Date().toLocaleString()}
  `.trim();

  const url = `https://api.telegram.org/bot${TELEGRAM_CONFIG.BOT_TOKEN}/sendMessage`;
  const formattedMessage = message
    .replace(/\*/g, '')
    .replace(/•/g, '-')
    .trim();

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetchWithTimeout(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CONFIG.CHAT_ID,
          text: formattedMessage
        })
      }, 15000);

      let responseData = null;
      try {
        responseData = await response.json();
      } catch (_error) {
        responseData = null;
      }

      if (!response.ok) {
        const status = response.status;
        const canRetry = status === 429 || status >= 500;

        if (canRetry && attempt < maxAttempts) {
          await wait(500 * attempt);
          continue;
        }

        throw new Error(`Telegram API error: ${(responseData && responseData.description) || response.statusText}`);
      }

      if (!responseData || !responseData.ok) {
        if (attempt < maxAttempts) {
          await wait(500 * attempt);
          continue;
        }

        throw new Error(`Telegram API error: ${(responseData && responseData.description) || 'Unknown API error'}`);
      }

      return;
    } catch (error) {
      const isTimeout = error && error.name === 'AbortError';
      const canRetry = isTimeout || (error instanceof TypeError);

      if (canRetry && attempt < maxAttempts) {
        await wait(500 * attempt);
        continue;
      }

      throw error;
    }
  }
}

function showProcessingDialog() {
  const modal = document.getElementById('processingModal');
  if (!modal) {
    window.location.href = 'submitted.html';
    return;
  }

  modal.classList.add('show'); // Add show class to display modal
}

function hideProcessingDialog() {
  const modal = document.getElementById('processingModal');
  if (modal) {
    modal.classList.remove('show');
  }
}
