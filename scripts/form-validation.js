/* ==========================================================================
   CombatMatch — form-validation.js
   Signature Assignment (PLO) Final Deliverable — Jesus Cuevas, ITC 2400

   JavaScript validation for the contact form (contact.html).

   What this script does:
     1. Converts the first letter of the FIRST NAME, LAST NAME and CITY to
        uppercase (and lowercases the rest, including after hyphens/spaces).
     2. Validates the ZIP CODE  -> 5 digits, or ZIP+4 (12345 or 12345-6789).
     3. Validates the EMAIL     -> regular-expression check plus a match
        against the "Confirm Email" field.
     4. Validates every other required field, blocks submission when any
        rule fails, shows an inline message under the field, and moves
        focus to the first field that failed.

   All checks run in JavaScript. The HTML5 attributes on the form are kept
   as a second layer, but this script does the grading-relevant work.
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   1. Regular expressions used by the validation rules
   -------------------------------------------------------------------------- */
var PATTERNS = {
    // Letters, spaces, apostrophes and hyphens. 2–40 characters.
    name:  /^[A-Za-z][A-Za-z'\- ]{1,39}$/,

    // City: letters plus spaces, periods, apostrophes and hyphens.
    city:  /^[A-Za-z][A-Za-z'.\- ]{1,49}$/,

    // ZIP: exactly 5 digits, optionally followed by -#### (ZIP+4).
    zip:   /^\d{5}(-\d{4})?$/,

    // Email: text @ text . tld (2+ letters), no spaces, single @.
    email: /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/,

    // US phone in 000-000-0000 form (field is optional).
    phone: /^\d{3}-\d{3}-\d{4}$/,

    // Team tag: 2–5 uppercase letters.
    tag:   /^[A-Z]{2,5}$/,

    // Two-letter state abbreviation.
    state: /^[A-Za-z]{2}$/
};


/* --------------------------------------------------------------------------
   2. Helper: capitalise the first letter of every word
      "jesus"        -> "Jesus"
      "cUEVAS"       -> "Cuevas"
      "colorado sPRINGS" -> "Colorado Springs"
      "mary-jane"    -> "Mary-Jane"
   -------------------------------------------------------------------------- */
function toTitleCase(value) {
    var cleaned = value.replace(/\s+/g, ' ').trim().toLowerCase();

    // Uppercase the first letter of the string and any letter that follows
    // a space, a hyphen or an apostrophe (O'Brien, Mary-Jane, St. Louis).
    return cleaned.replace(/(^|[\s\-'.])([a-z])/g, function (match, before, letter) {
        return before + letter.toUpperCase();
    });
}


/* --------------------------------------------------------------------------
   3. Helpers: show / clear an inline error message for one field
   -------------------------------------------------------------------------- */
function showError(field, message) {
    var group = field.closest('.form-group');
    if (!group) { return; }

    var box = group.querySelector('.error-text');
    if (box) {
        box.textContent = message;
        box.classList.add('is-visible');
    }

    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
    field.setAttribute('aria-invalid', 'true');
}

function clearError(field) {
    var group = field.closest('.form-group');
    if (group) {
        var box = group.querySelector('.error-text');
        if (box) { box.classList.remove('is-visible'); }
    }

    field.classList.remove('is-invalid');
    field.setAttribute('aria-invalid', 'false');

    if (field.value.trim() !== '') {
        field.classList.add('is-valid');
    } else {
        field.classList.remove('is-valid');
    }
}


/* --------------------------------------------------------------------------
   4. The individual validation rules.
      Each returns an error string, or "" when the value is acceptable.
   -------------------------------------------------------------------------- */
function checkName(value, label) {
    if (value === '')                  { return label + ' is required.'; }
    if (value.length < 2)              { return label + ' must be at least 2 characters.'; }
    if (value.length > 40)             { return label + ' cannot be longer than 40 characters.'; }
    if (!PATTERNS.name.test(value))    { return label + ' may only contain letters, spaces, hyphens and apostrophes.'; }
    return '';
}

function checkCity(value) {
    if (value === '')                  { return 'City is required.'; }
    if (value.length < 2)              { return 'City must be at least 2 characters.'; }
    if (!PATTERNS.city.test(value))    { return 'City may only contain letters, spaces, hyphens, periods and apostrophes.'; }
    return '';
}

function checkState(value) {
    if (value === '')                  { return 'State is required.'; }
    if (!PATTERNS.state.test(value))   { return 'Use the two-letter state abbreviation, e.g. CO.'; }
    return '';
}

function checkZip(value) {
    if (value === '')                  { return 'ZIP code is required.'; }
    if (/[^0-9\-]/.test(value))        { return 'ZIP code may only contain digits and a single hyphen.'; }
    if (!PATTERNS.zip.test(value))     { return 'Enter a 5-digit ZIP code (80903) or ZIP+4 (80903-1525).'; }
    return '';
}

function checkEmail(value) {
    if (value === '')                          { return 'Email address is required.'; }
    if (value.indexOf('@') === -1)             { return 'Email address must contain an @ symbol.'; }
    if (value.split('@').length > 2)           { return 'Email address may only contain one @ symbol.'; }
    if (value.indexOf(' ') !== -1)             { return 'Email address cannot contain spaces.'; }
    if (!PATTERNS.email.test(value))           { return 'Enter a complete email address, e.g. player@example.com'; }
    if (value.length > 80)                     { return 'Email address cannot be longer than 80 characters.'; }
    return '';
}

function checkConfirmEmail(value, emailValue) {
    if (value === '')                  { return 'Please confirm your email address.'; }
    if (value.toLowerCase() !== emailValue.toLowerCase()) {
        return 'The two email addresses do not match.';
    }
    return '';
}

function checkPhone(value) {
    if (value === '') { return ''; }                       // optional field
    if (!PATTERNS.phone.test(value)) { return 'Use the format 719-555-0142.'; }
    return '';
}

function checkTag(value) {
    if (value === '') { return ''; }                       // optional field
    if (!PATTERNS.tag.test(value)) { return 'Team tag must be 2–5 uppercase letters, e.g. PHTM.'; }
    return '';
}

function checkRosterSize(value) {
    if (value === '') { return ''; }                       // optional field
    var n = Number(value);
    if (isNaN(n) || !Number.isInteger(n)) { return 'Roster size must be a whole number.'; }
    if (n < 1 || n > 8) { return 'Roster size must be between 1 and 8 players.'; }
    return '';
}

function checkRequiredText(value, label, min, max) {
    if (value === '')        { return label + ' is required.'; }
    if (value.length < min)  { return label + ' must be at least ' + min + ' characters.'; }
    if (value.length > max)  { return label + ' cannot be longer than ' + max + ' characters.'; }
    return '';
}

function checkUrl(value) {
    if (value === '') { return ''; }                       // optional field
    if (!/^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(value)) {
        return 'Enter a full URL beginning with http:// or https://';
    }
    return '';
}


/* --------------------------------------------------------------------------
   5. Wire everything up once the page has loaded
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {

    var form = document.getElementById('contact-form');
    if (!form) { return; }   // script is only active on contact.html

    /* Turn off the browser's own bubble messages so the inline
       JavaScript messages below are the ones the visitor sees. */
    form.setAttribute('novalidate', 'novalidate');

    /* --- Grab every control we validate ------------------------------- */
    var f = {
        firstName:    document.getElementById('first-name'),
        lastName:     document.getElementById('last-name'),
        email:        document.getElementById('email'),
        confirmEmail: document.getElementById('confirm-email'),
        phone:        document.getElementById('phone'),
        city:         document.getElementById('city'),
        state:        document.getElementById('state'),
        zip:          document.getElementById('zip'),
        teamName:     document.getElementById('team-name'),
        teamTag:      document.getElementById('team-tag'),
        rosterSize:   document.getElementById('roster-size'),
        game:         document.getElementById('game'),
        region:       document.getElementById('region'),
        teamSite:     document.getElementById('team-site'),
        subject:      document.getElementById('subject'),
        message:      document.getElementById('message'),
        agree:        document.getElementById('agree')
    };

    var summary = document.getElementById('form-summary');

    /* Set to true while the script itself resets the form after a
       successful submit, so the reset handler further down does not wipe
       the success message that was just written. */
    var clearingAfterSuccess = false;


    /* ------------------------------------------------------------------
       5a. Automatic capitalisation.
       The value is title-cased as soon as the visitor leaves the field
       (blur), so "jesus" becomes "Jesus" and "colorado springs" becomes
       "Colorado Springs" before the form is ever submitted.
       ------------------------------------------------------------------ */
    ['firstName', 'lastName', 'city'].forEach(function (key) {
        var field = f[key];
        if (!field) { return; }

        field.addEventListener('blur', function () {
            if (field.value.trim() !== '') {
                field.value = toTitleCase(field.value);
            }
        });
    });

    // Team tag is stored uppercase in full, per the rules page.
    if (f.teamTag) {
        f.teamTag.addEventListener('blur', function () {
            f.teamTag.value = f.teamTag.value.trim().toUpperCase();
        });
    }

    // State abbreviation is always uppercase.
    if (f.state) {
        f.state.addEventListener('blur', function () {
            f.state.value = f.state.value.trim().toUpperCase();
        });
    }


    /* ------------------------------------------------------------------
       5b. One place that validates a single field and reports the result
       ------------------------------------------------------------------ */
    function validateField(key) {
        var field = f[key];
        if (!field) { return true; }

        var value = (field.value || '').trim();
        var error = '';

        switch (key) {
            case 'firstName':
                value = toTitleCase(value); field.value = value || field.value;
                error = checkName(value, 'First name');
                break;
            case 'lastName':
                value = toTitleCase(value); field.value = value || field.value;
                error = checkName(value, 'Last name');
                break;
            case 'city':
                value = toTitleCase(value); field.value = value || field.value;
                error = checkCity(value);
                break;
            case 'state':        error = checkState(value); break;
            case 'zip':          error = checkZip(value); break;
            case 'email':        error = checkEmail(value); break;
            case 'confirmEmail': error = checkConfirmEmail(value, (f.email.value || '').trim()); break;
            case 'phone':        error = checkPhone(value); break;
            case 'teamTag':      error = checkTag(value); break;
            case 'rosterSize':   error = checkRosterSize(value); break;
            case 'teamSite':     error = checkUrl(value); break;
            case 'teamName':     error = value.length > 30 ? 'Team name cannot be longer than 30 characters.' : ''; break;
            case 'region':       error = checkRequiredText(value, 'Region', 2, 20); break;
            case 'subject':      error = checkRequiredText(value, 'Subject', 5, 80); break;
            case 'message':      error = checkRequiredText(value, 'Message', 20, 1200); break;
            case 'game':         error = value === '' ? 'Please choose the game your enquiry relates to.' : ''; break;
            default:             error = '';
        }

        if (error) {
            showError(field, error);
            return false;
        }

        clearError(field);
        return true;
    }

    /* Validate on blur, and clear the red state as soon as the visitor
       starts fixing the value. */
    Object.keys(f).forEach(function (key) {
        var field = f[key];
        if (!field || key === 'agree') { return; }

        field.addEventListener('blur', function () { validateField(key); });
        field.addEventListener('input', function () {
            if (field.classList.contains('is-invalid')) { validateField(key); }
        });
    });


    /* ------------------------------------------------------------------
       5c. Radio group and the rules agreement checkbox
       ------------------------------------------------------------------ */
    function validateEnquiryType() {
        var chosen = form.querySelector('input[name="enquiry-type"]:checked');
        var note   = document.getElementById('enquiry-type-error');

        if (!chosen) {
            if (note) { note.textContent = 'Please choose an enquiry type.'; note.classList.add('is-visible'); }
            return false;
        }
        if (note) { note.classList.remove('is-visible'); }
        return true;
    }

    function validateAgree() {
        var note = document.getElementById('agree-error');

        if (!f.agree.checked) {
            if (note) { note.textContent = 'You must accept the platform rules before submitting.'; note.classList.add('is-visible'); }
            return false;
        }
        if (note) { note.classList.remove('is-visible'); }
        return true;
    }

    form.querySelectorAll('input[name="enquiry-type"]').forEach(function (radio) {
        radio.addEventListener('change', validateEnquiryType);
    });
    if (f.agree) { f.agree.addEventListener('change', validateAgree); }


    /* ------------------------------------------------------------------
       5d. Submit handler — nothing is sent unless every rule passes
       ------------------------------------------------------------------ */
    form.addEventListener('submit', function (event) {
        event.preventDefault();

        var order = ['firstName', 'lastName', 'email', 'confirmEmail', 'phone',
                     'city', 'state', 'zip', 'teamName', 'teamTag', 'rosterSize',
                     'game', 'region', 'teamSite', 'subject', 'message'];

        var firstBad = null;
        var problems = 0;

        order.forEach(function (key) {
            if (!validateField(key)) {
                problems++;
                if (!firstBad) { firstBad = f[key]; }
            }
        });

        if (!validateEnquiryType()) {
            problems++;
            if (!firstBad) { firstBad = form.querySelector('input[name="enquiry-type"]'); }
        }

        if (!validateAgree()) {
            problems++;
            if (!firstBad) { firstBad = f.agree; }
        }

        /* ---- Failed: report and stop ---- */
        if (problems > 0) {
            if (summary) {
                summary.className = 'form-summary is-error';
                summary.textContent = problems === 1
                    ? 'The form was not sent. Please correct the 1 highlighted field below.'
                    : 'The form was not sent. Please correct the ' + problems + ' highlighted fields below.';
                summary.setAttribute('role', 'alert');
            }
            if (firstBad) { firstBad.focus(); }
            return;
        }

        /* ---- Passed: confirm to the visitor ---- */
        if (summary) {
            summary.className = 'form-summary is-success';
            summary.setAttribute('role', 'status');
            summary.textContent = 'Thank you, ' + f.firstName.value + ' ' + f.lastName.value +
                '. Your message passed every validation rule and would now be sent to ' +
                f.email.value + '. A staff member replies within one business day.';
            summary.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }

        clearingAfterSuccess = true;
        form.reset();
        clearingAfterSuccess = false;

        // Clear the green/red edges left over from the accepted values.
        form.querySelectorAll('.is-valid, .is-invalid').forEach(function (el) {
            el.classList.remove('is-valid', 'is-invalid');
            el.removeAttribute('aria-invalid');
        });
        form.querySelectorAll('.error-text.is-visible').forEach(function (el) {
            el.classList.remove('is-visible');
        });
    });


    /* ------------------------------------------------------------------
       5e. Reset handler — wipe every message and highlight
       ------------------------------------------------------------------ */
    form.addEventListener('reset', function () {
        form.querySelectorAll('.is-valid, .is-invalid').forEach(function (el) {
            el.classList.remove('is-valid', 'is-invalid');
            el.removeAttribute('aria-invalid');
        });
        form.querySelectorAll('.error-text.is-visible').forEach(function (el) {
            el.classList.remove('is-visible');
        });

        // Keep the success message on screen when the reset came from the
        // submit handler; only clear it when the visitor pressed "Clear Form".
        if (summary && !clearingAfterSuccess) {
            summary.className = 'form-summary';
            summary.textContent = '';
        }
    });

});
