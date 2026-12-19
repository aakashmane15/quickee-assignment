function App() {
  return (
    <div className="site-shell">
      <div className="announcement">
        <span>AAKASH'S ASSIGNMENT</span>
        <span>GOOD THINGS TAKE TIME</span>
      </div>

      <header className="site-header">
        <a
          className="wordmark"
          href="#top"
          aria-label="Aakash's assignment home"
        >
          ASSIGNMENT<span>.</span>
        </a>

        <div className="header-right">
          <span className="header-note">A LITTLE SOMETHING FOR LATER</span>

          <button className="bag-button" type="button" disabled>
            BAG <span className="bag-count">0</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-content">
            <p className="eyebrow">AN EDIT FOR YOUR OFF-DUTY HOURS</p>

            <h1 id="hero-title">
              Your plans
              <br />
              called<span className="red-dot">.</span>
            </h1>

            <p className="hero-description">
              The finishing touches for wherever the evening takes you. Consider
              this your invitation to get dressed and get out.
            </p>

            <a className="primary-link" href="#the-edit">
              EXPLORE THE EDIT <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="hero-art" aria-hidden="true">
            <span className="art-small">THE NIGHT IS YOURS</span>
            <span className="art-number">
              AH
              <br />
              01
            </span>
            <span className="art-bottom">AN ORIGINAL</span>
          </div>
        </section>

        <section className="edit-intro" id="the-edit">
          <div>
            <p className="eyebrow">CURATED FOR THE IN-BETWEEN</p>
            <h2>
              Shop Accesories<span className="red-dot">.</span>
            </h2>
          </div>

          <p>
            Bags, shades, and little details that make the outfit. Our product
            collection is coming in the next step.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        Made with <span className="heart">♥</span> by Aakash Mane
      </footer>
    </div>
  );
}

export default App;
