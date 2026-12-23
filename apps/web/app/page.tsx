import { SiteFooter, SiteHeader } from './components/site-chrome';
import MediaTool from './tool';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          <p className="eyebrow">
            <span /> YOUR MEDIA, MADE SIMPLE
          </p>
          <h1 id="hero-title">
            Paste. Download.
            <br />
            <em>Enjoy.</em>
          </h1>
          <p className="hero-copy">
            A simpler home for the media you’re allowed to save.
            <br className="desktop-break" /> Built with a self-hosted engine, real previews, and clear boundaries.
          </p>
          <MediaTool />
          <p className="under-tool">Clear permissions. Real previews. No confusing fake download buttons.</p>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="wrap">
            <p className="eyebrow">A LITTLE LESS FRICTION</p>
            <h2>From link to file, in three steps.</h2>
            <div className="steps">
              <article>
                <span className="step-number">01</span>
                <h3>Bring your link</h3>
                <p>Paste a media URL. We detect the platform and validate the link format before calling any engine.</p>
              </article>
              <article>
                <span className="step-number">02</span>
                <h3>Preview what’s available</h3>
                <p>Permissions come first. Real native video/image previews appear when the engine resolves eligible media.</p>
              </article>
              <article>
                <span className="step-number">03</span>
                <h3>Save your media</h3>
                <p>Choose an actually available format. Downloads stream through short-lived signed grants with safe filenames.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="capabilities wrap" id="capabilities">
          <div>
            <p className="eyebrow">BUILT ON CLEAR BOUNDARIES</p>
            <h2>
              Useful tools.
              <br />
              Honest capabilities.
            </h2>
            <p>
              We mark each platform truthfully based on real authorized tests. Upstream support does not mean live
              verification is complete.
            </p>
          </div>
          <dl>
            <div>
              <dt>Original VIDLOAD media</dt>
              <dd className="available">Verified locally</dd>
            </div>
            <div>
              <dt>Instagram (Reels / Posts / Stories)</dt>
              <dd>Live verification pending</dd>
            </div>
            <div>
              <dt>Facebook (Videos / Reels)</dt>
              <dd>Live verification pending</dd>
            </div>
            <div>
              <dt>Snapchat (Spotlight / Public Stories)</dt>
              <dd>Live verification pending</dd>
            </div>
            <div>
              <dt>YouTube</dt>
              <dd>Creator export guidance</dd>
            </div>
          </dl>
        </section>

        <section className="faq-section" id="faq">
          <div className="wrap">
            <p className="eyebrow">COMMON QUESTIONS</p>
            <h2>How VIDLOAD works</h2>
            <div className="faq-list">
              <details>
                <summary>Do I need to enter my Instagram, Facebook, or Snapchat password?</summary>
                <p>Never. VIDLOAD does not ask for social passwords and does not bypass private-account restrictions.</p>
              </details>
              <details>
                <summary>Does VIDLOAD store my downloaded videos permanently?</summary>
                <p>No. Download grants expire automatically after 90 seconds (60 seconds for the local sample) and media is streamed rather than archived.</p>
              </details>
              <details>
                <summary>Why do some social links fail to resolve?</summary>
                <p>Private posts, expired stories, region-locked items, copyright-restricted audio, or platform anti-bot limits can legitimately prevent resolution.</p>
              </details>
              <details>
                <summary>How do I download my own YouTube videos?</summary>
                <p>Use YouTube Studio or Google Takeout directly. See our official YouTube creator download guide for step-by-step instructions.</p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
