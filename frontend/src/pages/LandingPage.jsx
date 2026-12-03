import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { API_BASE_URL } from '../api'
import { getParcels } from '../api/parcels'
import { LANDING_CONTENT } from '../data/landingContent'
import SeoHead from '../seo/SeoHead'
import heroSatelliteImg from '../../../src/assets/images/hero_exact_bg_clean_1796326291528.jpg'
import cardParcelImg from '../../../src/assets/images/card_orchard_parcel_1796326035315.jpg'
import featureGrovesImg from '../../../src/assets/images/feature_andalusia_groves_1796326036789.jpg'
import styles from './LandingPage.module.css'

const SAMPLE_PARCEL_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6'

const LOCALE_LINKS = [
  { code: 'en', to: '/en', label: 'English' },
  { code: 'fr', to: '/fr', label: 'Français' },
  { code: 'es', to: '/es', label: 'Español' },
  { code: 'ar', to: '/ar', label: 'العربية' },
]

function BrandMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.7" opacity="0.85" />
      <path
        d="M8.5 16.5C8.5 11.2 12.1 7.6 17.2 7.2C16.8 12.3 13.4 16.5 8.5 16.5Z"
        fill="currentColor"
      />
      <path
        d="M6.8 17.8C9.2 15.2 11.8 13.2 14.5 11.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ConsultationForm({ copy }) {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    role: copy.contact.fields.roles[0],
    region: copy.contact.fields.regions[0],
    areaHa: '',
  })
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSent, setFormSent] = useState(false)

  async function handleInquirySubmit(event) {
    event.preventDefault()
    setFormError('')
    const trimmedName = formState.name.trim()
    const trimmedEmail = formState.email.trim()
    if (!trimmedName) {
      setFormError('Please enter your name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.')
      return
    }

    setFormSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formState,
          name: trimmedName,
          email: trimmedEmail,
          locale: copy.lang,
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(data?.error?.message || 'Could not submit inquiry.')
      }
      setFormSent(true)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unexpected submission error.')
    } finally {
      setFormSubmitting(false)
    }
  }

  if (formSent) {
    return (
      <div className={styles.formSuccess} role="status">
        <strong>{copy.contact.successTitle}</strong>
        <p>{copy.contact.successBody}</p>
      </div>
    )
  }

  return (
    <form className={styles.inquiryForm} onSubmit={handleInquirySubmit}>
      <div className={styles.formRow}>
        <label className={styles.field}>
          <span>{copy.contact.fields.name}</span>
          <input
            type="text"
            required
            value={formState.name}
            placeholder={copy.contact.fields.namePlaceholder}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
          />
        </label>
        <label className={styles.field}>
          <span>{copy.contact.fields.email}</span>
          <input
            type="email"
            required
            value={formState.email}
            placeholder={copy.contact.fields.emailPlaceholder}
            onChange={(e) => setFormState({ ...formState, email: e.target.value })}
          />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.field}>
          <span>{copy.contact.fields.role}</span>
          <select
            value={formState.role}
            onChange={(e) => setFormState({ ...formState, role: e.target.value })}
          >
            {copy.contact.fields.roles.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>{copy.contact.fields.region}</span>
          <select
            value={formState.region}
            onChange={(e) => setFormState({ ...formState, region: e.target.value })}
          >
            {copy.contact.fields.regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
      </div>

      <label className={styles.field}>
        <span>{copy.contact.fields.areaHa}</span>
        <input
          type="number"
          min="0.1"
          step="0.1"
          value={formState.areaHa}
          placeholder={copy.contact.fields.areaPlaceholder}
          onChange={(e) => setFormState({ ...formState, areaHa: e.target.value })}
        />
      </label>

      {formError && (
        <p className={styles.formError} role="alert">{formError}</p>
      )}

      <button type="submit" className={styles.submitBtn} disabled={formSubmitting}>
        {formSubmitting ? copy.contact.submitting : copy.contact.submit}
      </button>
    </form>
  )
}

function LandingPage({ locale = 'en' }) {
  const copy = LANDING_CONTENT[locale] || LANDING_CONTENT.en

  const [heroImgFailed, setHeroImgFailed] = useState(false)
  const [logoImgFailed, setLogoImgFailed] = useState(false)
  const [cardImgFailed, setCardImgFailed] = useState(false)
  const [featureImgFailed, setFeatureImgFailed] = useState(false)
  const [featuredParcel, setFeaturedParcel] = useState({
    id: SAMPLE_PARCEL_ID,
    name: 'Finca Los Olivares',
    areaHa: 17.24,
  })
  const [parcelCount, setParcelCount] = useState(1)

  useEffect(() => {
    const controller = new AbortController()
    getParcels(controller.signal)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setParcelCount(list.length)
          setFeaturedParcel(list[0])
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const [primaryCap, secondCap, thirdCap] = copy.capabilities.items

  return (
    <div className={styles.page} dir={copy.dir}>
      <SeoHead
        lang={copy.lang}
        dir={copy.dir}
        title={copy.seo.title}
        description={copy.seo.description}
        locale={copy.locale}
        faqs={copy.faq.items}
      />

      {/* ── HERO FRAME (Exact User Background + Reference 2 Framing) ── */}
      <section className={styles.hero} id="top">
        {!heroImgFailed ? (
          <img
            src={heroSatelliteImg}
            alt="Earth-observation satellite orbiting sunlit Mediterranean olive trees above the clouds"
            className={styles.heroBg}
            referrerPolicy="no-referrer"
            fetchPriority="high"
            onError={() => setHeroImgFailed(true)}
          />
        ) : (
          <div className={styles.heroBgFallback} aria-hidden="true" />
        )}
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroContainer}>
          {/* 3-Zone Top Bar */}
          <header className={styles.navbar}>
            <Link to={copy.lang === 'en' ? '/' : `/${copy.lang}`} className={styles.brand}>
              {!logoImgFailed ? (
                <span className={styles.brandLogoWrap}>
                  <img
                    src="/assets/aistudio/Black_and_White_Simple_Real_Estate_Logo_-_1_8281e9c9.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.brandLogoImg}
                    onError={() => setLogoImgFailed(true)}
                  />
                </span>
              ) : (
                <BrandMark />
              )}
              <span>AgriDeep</span>
            </Link>

            <nav className={styles.navLinks} aria-label="Primary navigation">
              <button
                type="button"
                className={`${styles.navLink} ${styles.navLinkActive}`}
                onClick={() => scrollToSection('top')}
              >
                {copy.nav.home}
              </button>
              <button
                type="button"
                className={styles.navLink}
                onClick={() => scrollToSection('capabilities')}
              >
                {copy.nav.capabilities}
              </button>
              <button
                type="button"
                className={styles.navLink}
                onClick={() => scrollToSection('science')}
              >
                {copy.nav.science}
              </button>
              <button
                type="button"
                className={styles.navLink}
                onClick={() => scrollToSection('faq')}
              >
                {copy.nav.faq}
              </button>
              <Link to="/analysis" className={styles.navLink}>
                {copy.nav.parcels}
              </Link>
            </nav>

            <div className={styles.navAction}>
              <Link to="/parcels/new" className={styles.navCta}>
                {copy.nav.cta}
              </Link>
            </div>
          </header>

          {/* Hero Body: Left Copy Stack + Bottom-Right Floating Highlight Card */}
          <div className={styles.heroBody}>
            <div className={styles.heroCopy}>
              <span className={styles.heroEyebrow}>{copy.hero.eyebrow}</span>
              <h1 className={styles.heroTitle}>
                {copy.hero.titleLine1}
                <br />
                {copy.hero.titleLine2}
              </h1>
              <p className={styles.heroSubtitle}>{copy.hero.subtitle}</p>
              <div className={styles.heroActions}>
                <Link to="/parcels/new" className={styles.primaryCta}>
                  <span>{copy.hero.primaryCta}</span>
                  <span className={styles.ctaArrow}>
                    <ArrowIcon />
                  </span>
                </Link>
                <nav className={styles.heroLocales} aria-label="Language switcher">
                  {LOCALE_LINKS.map((item) => (
                    <Link
                      key={item.code}
                      to={item.to}
                      className={`${styles.localeLink} ${copy.lang === item.code ? styles.localeLinkActive : ''}`}
                      hrefLang={item.code}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>

            <Link
              to={`/map/${encodeURIComponent(featuredParcel.id)}`}
              className={styles.floatingCard}
            >
              <div className={styles.floatingThumbWrap}>
                {!cardImgFailed ? (
                  <img
                    src={cardParcelImg}
                    alt="Aerial olive orchard parcel showing Sentinel-2 NDVI greenness gradient across tree rows"
                    className={styles.floatingThumb}
                    referrerPolicy="no-referrer"
                    onError={() => setCardImgFailed(true)}
                  />
                ) : (
                  <div className={styles.thumbFallback} aria-hidden="true" />
                )}
              </div>
              <div className={styles.floatingContent}>
                <div className={styles.floatingStatRow}>
                  <strong className={styles.floatingStat}>{copy.hero.cardStat}</strong>
                  <span className={styles.floatingMeta}>
                    {parcelCount} {parcelCount === 1 ? copy.hero.cardMetaSingle : copy.hero.cardMetaReady}
                  </span>
                </div>
                <p className={styles.floatingText}>
                  {copy.hero.cardTextBefore} <strong>{featuredParcel.name}</strong> (
                  {Number(featuredParcel.areaHa).toFixed(2)} ha).
                </p>
                <span className={styles.floatingLink}>{copy.hero.cardLink}</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── CAPABILITIES BENTO ───────────────────────────────────── */}
      <section className={styles.section} id="capabilities">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>{copy.capabilities.kicker}</span>
            <h2 className={styles.sectionTitle}>{copy.capabilities.title}</h2>
            <p className={styles.sectionLead}>{copy.capabilities.lead}</p>
          </div>

          <div className={styles.bentoGrid}>
            <article className={styles.bentoPrimary}>
              <div className={styles.bentoMediaWrap}>
                {!featureImgFailed ? (
                  <img
                    src={featureGrovesImg}
                    alt="Sunlit rows of Mediterranean olive trees in rolling orchard terrain"
                    className={styles.bentoMedia}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setFeatureImgFailed(true)}
                  />
                ) : (
                  <div className={styles.bentoMediaFallback} aria-hidden="true" />
                )}
              </div>
              <div className={styles.bentoBody}>
                <span className={styles.stepLabel}>{primaryCap.step}</span>
                <h3>{primaryCap.title}</h3>
                <p>{primaryCap.body}</p>
                <Link to={primaryCap.to} className={styles.inlineLink}>
                  {primaryCap.linkLabel}
                </Link>
              </div>
            </article>

            <div className={styles.bentoStack}>
              <article className={styles.bentoCard}>
                <span className={styles.stepLabel}>{secondCap.step}</span>
                <h3>{secondCap.title}</h3>
                <p>{secondCap.body}</p>
                <div className={styles.cardMetaRow}>
                  {secondCap.meta.map((tag, idx) => (
                    <span key={tag}>
                      {idx > 0 && <span aria-hidden="true"> · </span>}
                      {tag}
                    </span>
                  ))}
                </div>
                <Link
                  to={`${secondCap.toPrefix}${encodeURIComponent(featuredParcel.id)}`}
                  className={styles.inlineLink}
                >
                  {secondCap.linkLabel}
                </Link>
              </article>

              <article className={styles.bentoCard}>
                <span className={styles.stepLabel}>{thirdCap.step}</span>
                <h3>{thirdCap.title}</h3>
                <p>{thirdCap.body}</p>
                <div className={styles.cardMetaRow}>
                  {thirdCap.meta.map((tag, idx) => (
                    <span key={tag}>
                      {idx > 0 && <span aria-hidden="true"> · </span>}
                      {tag}
                    </span>
                  ))}
                </div>
                <Link to={thirdCap.to} className={styles.inlineLink}>
                  {thirdCap.linkLabel}
                </Link>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* ── AGRONOMIC RIGOR SECTION ──────────────────────────────── */}
      <section className={styles.workflowSection} id="science">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>{copy.science.kicker}</span>
            <h2 className={styles.sectionTitle}>{copy.science.title}</h2>
            <p className={styles.sectionLead}>{copy.science.lead}</p>
          </div>

          <div className={styles.workflowGrid}>
            {copy.science.pillars.map((pillar) => (
              <article key={pillar.label} className={styles.workflowStep}>
                <span className={styles.workflowNum}>{pillar.label}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── PILOT & COOPERATIVE CONSULTATION SECTION ─────────────── */}
      <section className={styles.section} id="contact">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>{copy.contact.kicker}</span>
            <h2 className={styles.sectionTitle}>{copy.contact.title}</h2>
            <p className={styles.sectionLead}>{copy.contact.lead}</p>
          </div>

          <div className={styles.contactGrid}>
            <div className={styles.directCard}>
              <h3>{copy.contact.directTitle}</h3>
              <p>{copy.contact.directBody}</p>
              <Link to="/parcels/new" className={styles.bannerBtn}>
                {copy.contact.directCta}
              </Link>
            </div>

            <div className={styles.formCard}>
              <h3>{copy.contact.formTitle}</h3>
              <ConsultationForm key={copy.lang} copy={copy} />
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ──────────────────────────────────────────── */}
      <section className={styles.faqSection} id="faq">
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionKicker}>{copy.faq.kicker}</span>
            <h2 className={styles.sectionTitle}>{copy.faq.title}</h2>
          </div>

          <div className={styles.faqList}>
            {copy.faq.items.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary className={styles.faqQuestion}>{item.question}</summary>
                <p className={styles.faqAnswer}>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── QUIET FOOTER ─────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <BrandMark />
            <span>AgriDeep</span>
          </div>

          <nav className={styles.footerLinks} aria-label="Workspace links">
            <Link to="/parcels/new">{copy.footer.links.newParcel}</Link>
            <Link to="/analysis">{copy.footer.links.savedParcels}</Link>
            <Link to={`/map/${encodeURIComponent(featuredParcel.id)}`}>
              {copy.footer.links.mapViewer}
            </Link>
            <Link to="/report">{copy.footer.links.reports}</Link>
          </nav>

          <nav className={styles.footerLocales} aria-label="Languages">
            {LOCALE_LINKS.map((item) => (
              <Link
                key={item.code}
                to={item.to}
                className={copy.lang === item.code ? styles.footerLocaleActive : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <p className={styles.footerNote}>{copy.footer.note}</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
