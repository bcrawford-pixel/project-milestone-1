/* ==========================================================================
   1. DOM INTERACTION (querySelector + addEventListener)
      - Show / hide extra bio section on index.html
      - Dynamic skill filter on projects.html
   ========================================================================== */

const toggleBioBtn = document.querySelector('#toggle-bio-btn');
const extraBio = document.querySelector('#extra-bio');

if (toggleBioBtn && extraBio) {
  toggleBioBtn.addEventListener('click', () => {
    const isExpanded = toggleBioBtn.getAttribute('aria-expanded') === 'true';
    const nextExpanded = !isExpanded;

    toggleBioBtn.setAttribute('aria-expanded', String(nextExpanded));
    extraBio.hidden = !nextExpanded;
    toggleBioBtn.textContent = nextExpanded ? 'Show Less' : 'More About Me';
  });
}

const skillFilterButtons = document.querySelectorAll('.skill-filter-btn');
const skillItems = document.querySelectorAll('#game-skills-list li');

if (skillFilterButtons.length > 0 && skillItems.length > 0) {
  skillFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedSkill = button.dataset.skill;

      skillFilterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });

      skillItems.forEach((item) => {
        const matches = selectedSkill === 'all' || item.dataset.skill === selectedSkill;
        item.hidden = !matches;
      });
    });
  });
}

/* ==========================================================================
   2. ACCESSIBLE CONTACT FORM VALIDATION (about.html)
      - Prevents submission when required fields are empty or invalid
      - Displays accessible errors in the DOM (no alert())
      - Clears errors dynamically as the user corrects fields
   ========================================================================== */

const contactForm = document.querySelector('#contact-form');

if (contactForm) {
  const statusEl = contactForm.querySelector('#form-status');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const formFields = [
    {
      input: contactForm.querySelector('#full-name'),
      errorEl: contactForm.querySelector('#name-error'),
      validate: (value) => {
        if (value.trim() === '') {
          return 'Please enter your full name.';
        }
        return '';
      }
    },
    {
      input: contactForm.querySelector('#email-address'),
      errorEl: contactForm.querySelector('#email-error'),
      validate: (value) => {
        const trimmed = value.trim();
        if (trimmed === '') {
          return 'Please enter your email address.';
        }
        if (!emailPattern.test(trimmed)) {
          return 'Please enter a valid email address (e.g., user@example.com).';
        }
        return '';
      }
    },
    {
      input: contactForm.querySelector('#message'),
      errorEl: contactForm.querySelector('#message-error'),
      validate: (value) => {
        if (value.trim() === '') {
          return 'Please enter your message.';
        }
        return '';
      }
    }
  ];

  function validateField(field) {
    if (!field.input || !field.errorEl) return true;

    const errorMessage = field.validate(field.input.value);
    field.errorEl.textContent = errorMessage;
    field.input.setAttribute('aria-invalid', String(Boolean(errorMessage)));

    return !errorMessage;
  }

  // Clear or update error messages as soon as the user types or changes input
  formFields.forEach((field) => {
    if (!field.input) return;

    field.input.addEventListener('input', () => {
      validateField(field);
      if (statusEl) {
        statusEl.textContent = '';
      }
    });
  });

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (statusEl) {
      statusEl.textContent = '';
    }

    const results = formFields.map((field) => ({
      field,
      isValid: validateField(field)
    }));

    const firstInvalid = results.find((item) => !item.isValid);
    if (firstInvalid) {
      firstInvalid.field.input?.focus();
      return;
    }

    if (statusEl) {
      statusEl.textContent = 'Thank you! Your message has been validated and is ready to send.';
    }

    contactForm.reset();

    formFields.forEach((field) => {
      if (field.errorEl) {
        field.errorEl.textContent = '';
      }
      field.input?.setAttribute('aria-invalid', 'false');
    });
  });
}

/* ==========================================================================
   3. OPTIONAL BONUS: PUBLIC API FETCH (GitHub Profile Card)
      - Fetches live data from GitHub's public API with error handling
      - Safe DOM creation (textContent) to avoid XSS
   ========================================================================== */

const loadGithubBtn = document.querySelector('#load-github-btn');
const githubCard = document.querySelector('#github-card');

async function fetchGithubProfile(username) {
  if (!githubCard) return;

  githubCard.textContent = 'Loading GitHub profile...';

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const profile = await response.json();

    githubCard.textContent = '';

    const container = document.createElement('div');
    container.className = 'github-profile-box';

    if (profile.avatar_url) {
      const avatar = document.createElement('img');
      avatar.src = profile.avatar_url;
      avatar.alt = `${profile.login} GitHub avatar`;
      avatar.width = 64;
      avatar.height = 64;
      container.appendChild(avatar);
    }

    const heading = document.createElement('h3');
    heading.textContent = profile.name
      ? `${profile.name} (@${profile.login})`
      : `@${profile.login}`;

    const bio = document.createElement('p');
    bio.textContent = profile.bio || 'No bio provided on GitHub.';

    const stats = document.createElement('p');
    stats.textContent = `Public Repositories: ${profile.public_repos}`;

    const link = document.createElement('a');
    link.href = profile.html_url;
    link.textContent = 'View GitHub Profile';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    container.append(heading, bio, stats, link);
    githubCard.appendChild(container);
  } catch (error) {
    githubCard.textContent =
      'Unable to load GitHub profile right now. Please check your connection or username and try again.';
    console.error('GitHub fetch failed:', error);
  }
}

if (loadGithubBtn && githubCard) {
  loadGithubBtn.addEventListener('click', () => {
    fetchGithubProfile('bcrawford-pixel');
  });
}
