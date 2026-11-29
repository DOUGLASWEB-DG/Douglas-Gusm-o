/**
 * Portfolio — Efeitos inspirados em Three.js PBR Pipeline
 *
 * Conceitos traduzidos do código Three.js:
 * - randomGenerator(seed) → seed-based procedural generation
 * - CanvasTexture → procedural noise backgrounds
 * - InstancedMesh → particle system com transforms individuais
 * - MeshPhysicalMaterial → glass/clearcoat simulation
 * - Shadow mapping → multi-layer depth
 * - envMap → environment reflection follow cursor
 * - normalMap → parallax depth layers
 * - anisotropy → directional gradient surfaces
 */

// ========================================
// SEEDED RANDOM GENERATOR
// Igual ao seu: seed-based para consistência procedural
// ========================================
function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const random = randomGenerator(42)

// ========================================
// PROCEDURAL NOISE TEXTURE (CanvasTexture)
// Gera noise procedural como no seu surface() com canvas
// ========================================
function createNoiseTexture(width, height, opacity) {
  if (opacity === undefined) opacity = 0.03
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const imageData = ctx.createImageData(width, height)
  const data = imageData.data
  const noiseRandom = randomGenerator(7919)

  for (let i = 0; i < data.length; i += 4) {
    const value = noiseRandom() * 255
    data[i] = value
    data[i + 1] = value
    data[i + 2] = value
    data[i + 3] = opacity * 255
  }

  ctx.putImageData(imageData, 0, 0)
  return canvas
}

// ========================================
// PROCEDURAL GRADIENT TEXTURE
// Como o seu panelMap com createLinearGradient
// ========================================
function createGradientTexture(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, '#0a0a1a')
  gradient.addColorStop(0.3, '#0d0d1f')
  gradient.addColorStop(0.6, '#08081a')
  gradient.addColorStop(1, '#0a0a14')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  const noiseRandom = randomGenerator(31337)
  for (let i = 0; i < 2000; i++) {
    const x = noiseRandom() * width
    const y = noiseRandom() * height
    const size = noiseRandom() * 1.5
    const alpha = noiseRandom() * 0.08
    ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }

  return canvas
}

// ========================================
// PARTICLE SYSTEM (InstancedMesh-like)
// Cada partícula tem transform individual como no seu blade matrix
// ========================================
class ParticleSystem {
  constructor(container, count) {
    if (count === undefined) count = 60
    this.canvas = document.createElement('canvas')
    this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;'
    container.appendChild(this.canvas)
    this.ctx = this.canvas.getContext('2d')
    this.particles = []
    this.random = randomGenerator(278)
    this.animationId = null
    this.mouseX = 0
    this.mouseY = 0

    this.resize()
    this.initParticles(count)
    this.animate()

    window.addEventListener('resize', () => this.resize())
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect()
    this.canvas.width = rect.width * window.devicePixelRatio
    this.canvas.height = rect.height * window.devicePixelRatio
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
  }

  initParticles(count) {
    const w = this.canvas.width / window.devicePixelRatio
    const h = this.canvas.height / window.devicePixelRatio

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: this.random() * w,
        y: this.random() * h,
        vx: (this.random() - 0.5) * 0.3,
        vy: (this.random() - 0.5) * 0.2 - 0.1,
        size: 1 + this.random() * 2.5,
        opacity: 0.1 + this.random() * 0.4,
        hue: 250 + this.random() * 30,
        life: this.random() * 1000,
        maxLife: 800 + this.random() * 600,
      })
    }
  }

  setMouse(x, y) {
    this.mouseX = x
    this.mouseY = y
  }

  animate() {
    const w = this.canvas.width / window.devicePixelRatio
    const h = this.canvas.height / window.devicePixelRatio
    this.ctx.clearRect(0, 0, w, h)

    this.particles.forEach(p => {
      p.life += 1
      if (p.life > p.maxLife) {
        p.life = 0
        p.x = this.random() * w
        p.y = h + 10
      }

      const dx = this.mouseX - p.x
      const dy = this.mouseY - p.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 150) {
        const force = (150 - dist) / 150 * 0.02
        p.vx -= dx * force * 0.01
        p.vy -= dy * force * 0.01
      }

      p.x += p.vx
      p.y += p.vy
      p.vx *= 0.99
      p.vy *= 0.99

      const lifeRatio = p.life / p.maxLife
      const alpha = lifeRatio < 0.1
        ? lifeRatio * 10 * p.opacity
        : lifeRatio > 0.9
          ? (1 - lifeRatio) * 10 * p.opacity
          : p.opacity

      this.ctx.beginPath()
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      this.ctx.fillStyle = `hsla(${p.hue}, 70%, 65%, ${alpha})`
      this.ctx.fill()

      if (p.size > 1.8) {
        this.ctx.beginPath()
        this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2)
        this.ctx.fillStyle = `hsla(${p.hue}, 70%, 65%, ${alpha * 0.15})`
        this.ctx.fill()
      }
    })

    this.animationId = requestAnimationFrame(() => this.animate())
  }

  destroy() {
    if (this.animationId) cancelAnimationFrame(this.animationId)
  }
}

// ========================================
// NAVBAR
// ========================================
const navbar = document.getElementById('navbar')
const navToggle = document.getElementById('navToggle')
const navLinks = document.getElementById('navLinks')

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50)
})

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active')
  navLinks.classList.toggle('active')
})

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active')
    navLinks.classList.remove('active')
  })
})

// Active section tracking
const sections = document.querySelectorAll('section[id]')
const navLinkEls = document.querySelectorAll('.nav-link')

function updateActiveNav() {
  const scrollPos = window.scrollY + 200
  sections.forEach(section => {
    const top = section.offsetTop
    const height = section.offsetHeight
    const id = section.getAttribute('id')
    if (scrollPos >= top && scrollPos < top + height) {
      navLinkEls.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`)
      })
    }
  })
}
window.addEventListener('scroll', updateActiveNav)

// ========================================
// PROCEDURAL BACKGROUND
// CanvasTexture com noise + gradient
// ========================================
function initProceduralBackground() {
  const heroBg = document.getElementById('heroBg')
  if (!heroBg) return

  const gradientCanvas = createGradientTexture(800, 600)
  gradientCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0.6;'
  heroBg.appendChild(gradientCanvas)

  const noiseCanvas = createNoiseTexture(512, 512, 0.04)
  noiseCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:overlay;opacity:0.4;'
  heroBg.appendChild(noiseCanvas)

  const lightDiv = document.createElement('div')
  lightDiv.style.cssText = `
    position:absolute;inset:0;
    background: radial-gradient(ellipse at 70% 40%, rgba(139,92,246,0.06) 0%, transparent 50%),
                radial-gradient(ellipse at 30% 70%, rgba(59,130,246,0.04) 0%, transparent 40%);
  `
  heroBg.appendChild(lightDiv)
}

// ========================================
// PARTICLE SYSTEM INIT
// ========================================
let particleSystem = null

function initParticles() {
  const container = document.getElementById('particles')
  if (!container) return
  particleSystem = new ParticleSystem(container, 55)
}

// ========================================
// CURSOR GLOW — Environment map follow
// ========================================
function initCursorGlow() {
  if (window.innerWidth <= 768) return

  const glow = document.createElement('div')
  glow.className = 'cursor-glow'
  document.body.appendChild(glow)

  let targetX = 0, targetY = 0
  let currentX = 0, currentY = 0

  document.addEventListener('mousemove', (e) => {
    targetX = e.clientX
    targetY = e.clientY
    if (particleSystem) {
      particleSystem.setMouse(e.clientX, e.clientY)
    }
  })

  function updateGlow() {
    currentX += (targetX - currentX) * 0.08
    currentY += (targetY - currentY) * 0.08
    glow.style.transform = `translate(${currentX - 175}px, ${currentY - 175}px)`
    requestAnimationFrame(updateGlow)
  }
  updateGlow()
}

// ========================================
// PARALLAX 3D — Normal map depth simulation
// ========================================
function initParallax3D() {
  if (window.innerWidth <= 768) return

  const cards = document.querySelectorAll('.pbr-surface, .skill-card, .project-mockup')

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5

      const rotateX = y * -6
      const rotateY = x * 6
      const translateZ = 10

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${translateZ}px) translateY(-6px)`
    })

    card.addEventListener('mouseleave', () => {
      card.style.transform = ''
    })
  })
}

// ========================================
// PROFILE IMAGE PARALLAX
// ========================================
function initImageParallax() {
  const container = document.querySelector('.hero-image-container')
  if (!container) return

  document.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2

    const deltaX = (e.clientX - centerX) / 40
    const deltaY = (e.clientY - centerY) / 40

    container.style.transform = `translate(${deltaX}px, ${deltaY}px)`

    const clearcoat = container.querySelector('.image-clearcoat')
    if (clearcoat) {
      const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI)
      clearcoat.style.background = `linear-gradient(${angle + 135}deg, rgba(255,255,255,0.1) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.03) 100%)`
    }
  })
}

// ========================================
// SCROLL REVEAL
// ========================================
function initScrollReveal() {
  const elements = document.querySelectorAll(
    '.about-card, .about-extra, .skills-category, .project-showcase, .contact-card, .section-header'
  )

  elements.forEach(el => {
    el.classList.add('reveal-item')
  })

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible')
        }, index * 100)
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

  elements.forEach(el => observer.observe(el))
}

// ========================================
// SKILL CARDS STAGGER
// ========================================
function initSkillStagger() {
  const categories = document.querySelectorAll('.skills-category')

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const cards = entry.target.querySelectorAll('.skill-card')
        cards.forEach((card, index) => {
          setTimeout(() => {
            card.style.opacity = '1'
            card.style.transform = 'translateY(0) scale(1)'
          }, index * 60)
        })
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.2 })

  categories.forEach(cat => observer.observe(cat))

  document.querySelectorAll('.skill-card').forEach(card => {
    card.style.opacity = '0'
    card.style.transform = 'translateY(20px) scale(0.95)'
    card.style.transition = 'opacity 0.5s cubic-bezier(0.16,1,0.3,1), transform 0.5s cubic-bezier(0.16,1,0.3,1), background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease'
  })
}

// ========================================
// SMOOTH SCROLL
// ========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault()
    const target = document.querySelector(this.getAttribute('href'))
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 80,
        behavior: 'smooth'
      })
    }
  })
})

// ========================================
// INIT ALL
// ========================================
function init() {
  initProceduralBackground()
  initParticles()
  initCursorGlow()
  initParallax3D()
  initImageParallax()
  initScrollReveal()
  initSkillStagger()

  document.body.style.opacity = '1'
}

document.body.style.opacity = '0'
document.body.style.transition = 'opacity 0.4s ease'

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}

console.log('%c🚀 Portfolio — PBR-Inspired Design', 'color: #8b5cf6; font-size: 14px; font-weight: bold;')
console.log('%cEfeitos: Procedural Noise · InstancedMesh Particles · Parallax 3D · Clearcoat Glass · Shadow Mapping', 'color: #a0a0b0; font-size: 11px;')
