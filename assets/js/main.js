const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/*=============== DARK / LIGHT THEME ===============*/
// The starting theme is set by the small script in the <head> of index.html
const root = document.documentElement
const themeButtons = document.querySelectorAll('.theme-toggle')

function setTheme(theme) {
    root.dataset.theme = theme
    const other = theme === 'dark' ? 'light' : 'dark'

    themeButtons.forEach(button => {
        button.setAttribute('aria-label', `Switch to ${other} theme`)
        button.querySelector('i').className = theme === 'dark' ? 'uil uil-sun' : 'uil uil-moon'
    })
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0b0b0f' : '#f9f9fc'
}

themeButtons.forEach(button => {
    button.addEventListener('click', () => {
        const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
        setTheme(theme)
        try { localStorage.setItem('theme', theme) } catch { /* storage blocked: lasts for this visit */ }
    })
})

setTheme(root.dataset.theme)

/*=============== SHOW / HIDE SIDEBAR ===============*/
const navToggle = document.getElementById('nav-toggle')
const sidebar = document.getElementById('sidebar')

function setSidebar(open) {
    sidebar.classList.toggle('show-sidebar', open)
    navToggle.setAttribute('aria-expanded', open)
    navToggle.querySelector('i').className = open ? 'bx bx-x' : 'bx bx-menu'

    // Keep keyboard focus inside the menu while it covers the page
    document.querySelectorAll('.main, .footer, .scrollup').forEach(el => { el.inert = open })
}

navToggle.addEventListener('click', () => setSidebar(!sidebar.classList.contains('show-sidebar')))
document.getElementById('sidebar-overlay').addEventListener('click', () => setSidebar(false))
document.querySelectorAll('.nav__link, .topbar__logo').forEach(link => {
    link.addEventListener('click', () => setSidebar(false))
})

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && sidebar.classList.contains('show-sidebar')) {
        setSidebar(false)
        navToggle.focus()
    }
})

// Reset when the window grows back to the desktop layout
window.matchMedia('(max-width: 1100px)').addEventListener('change', () => setSidebar(false))

/*=============== SKILLS TABS ===============*/
const tabs = [...document.querySelectorAll('.skills__tab')]

function selectTab(selected) {
    tabs.forEach(tab => {
        const isSelected = tab === selected
        tab.setAttribute('aria-selected', isSelected)
        tab.tabIndex = isSelected ? 0 : -1
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected
    })
}

tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab))
    tab.addEventListener('keydown', event => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
        if (!step) return
        event.preventDefault()
        const next = tabs[(index + step + tabs.length) % tabs.length]
        selectTab(next)
        next.focus()
    })
})

/*=============== MIXITUP FILTER PORTFOLIO ===============*/
mixitup('.work__container', {
    selectors: { target: '.work__card' },
    animation: { enable: !reduceMotion, duration: 300 }
})

/*===== Work Popup =====*/
const popup = document.getElementById('work-popup')

document.querySelectorAll('.work__card').forEach(card => {
    card.addEventListener('click', () => {
        const title = card.querySelector('.work__title').textContent
        const image = popup.querySelector('.popup__img')

        image.src = card.querySelector('img').src
        image.alt = `Screens from the ${title} project`
        popup.querySelector('.popup__title').textContent = title
        popup.querySelector('.popup__type').textContent = card.dataset.type
        popup.querySelector('.popup__description').textContent = card.dataset.description
        popup.showModal()
    })
})

/*=============== SERVICES MODAL ===============*/
const modal = document.getElementById('services-modal')

document.querySelectorAll('.services__item').forEach(item => {
    item.querySelector('.services__button').addEventListener('click', () => {
        modal.querySelector('.popup__title').textContent = item.querySelector('h3').textContent
        modal.querySelector('.popup__description').textContent = item.querySelector('p').textContent
        modal.querySelector('.modal__list').innerHTML = item.querySelector('.services__details').innerHTML
        modal.showModal()
    })
})

modal.querySelector('.button').addEventListener('click', () => modal.close())

/*===== Close either popup with its button or a click on the backdrop =====*/
document.querySelectorAll('.popup').forEach(dialog => {
    dialog.querySelector('.popup__close').addEventListener('click', () => dialog.close())
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close()
    })
})

/*=============== SWIPER TESTIMONIAL ===============*/
new Swiper('.testimonial__swiper', {
    spaceBetween: 24,
    grabCursor: true,
    keyboard: { enabled: true },
    pagination: {
        el: '.swiper-pagination',
        clickable: true
    },
    breakpoints: {
        768: { slidesPerView: 2 }
    }
})

/*=============== CONTACT FORM ===============*/
// There is no server, so this opens the visitor's email app with the message filled in
const contactForm = document.getElementById('contact-form')

contactForm.addEventListener('submit', event => {
    event.preventDefault()

    const { name, email, message } = Object.fromEntries(new FormData(contactForm))
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`)
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`)
    const address = contactForm.dataset.email

    window.location.href = `mailto:${address}?subject=${subject}&body=${body}`
    contactForm.querySelector('.contact__status').textContent =
        `Your email app should open with the message ready to send. If it doesn't, write to ${address}.`
})

/*=============== SCROLL SECTIONS ACTIVE LINK & SCROLL UP ===============*/
const navLinks = [...document.querySelectorAll('.nav__link')]
const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href')))
const scrollUp = document.getElementById('scroll-up')

function onScroll() {
    const line = window.innerHeight * 0.4
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2

    // The last linked section whose top has passed the line is the current one
    let current = 0
    navSections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= line) current = index
    })
    if (atBottom) current = navLinks.length - 1

    navLinks.forEach((link, index) => {
        link.classList.toggle('active-link', index === current)
        if (index === current) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
    })

    scrollUp.classList.toggle('show-scroll', window.scrollY >= 500)
}

window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

/*=============== FOOTER YEAR ===============*/
document.getElementById('year').textContent = new Date().getFullYear()
