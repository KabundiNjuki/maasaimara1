// Shared nav + footer injection so we maintain in one place
(function(){
  const PAGES = [
    {h:"home.html",l:"Home"},
    {h:"attractions.html",l:"Attractions"},
    {h:"about.html",l:"About Us"},
    {h:"strategy.html",l:"Strategy"},
    {h:"programmes.html",l:"Programmes"},
    {h:"media.html",l:"Media Centre"},
    {h:"resources.html",l:"Resources"},
    {h:"connect.html",l:"Connect"}
  ];
  const cur = (location.pathname.split('/').pop()||'home.html');
  const navHTML = `
  <nav class="nav">
    <a class="brand" href="home.html">
      <img src="assets/logo.png" alt="Maasai Mara">
      <span>MAASAI MARA</span>
    </a>
    <ul>
      ${PAGES.map(p=>`<li><a href="${p.h}" class="${p.h===cur?'active':''}">${p.l}</a></li>`).join('')}
    </ul>
    <button class="menu-btn" aria-label="Menu">☰</button>
  </nav>`;
  const footerHTML = `
  <footer>
    <div class="container">
      <div class="grid">
        <div>
          <div class="brand">
            <img src="assets/logo.png" alt="Maasai Mara">
            <span>MAASAI MARA</span>
          </div>
          <p class="tag">Africa's Crown Jewel</p>
          <p style="margin-top:18px;color:#bdaa84;max-width:380px">The official home of the Maasai Mara National Reserve — protecting one of the world's most significant ecological landscapes.</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <a href="migration.html">Great Wildebeest Migration</a>
          <a href="attractions.html#culture">Maasai Culture</a>
          <a href="resources.html">The Mara River</a>
          <a href="https://www.instagram.com/maasaimara_nationalreserve" target="_blank" rel="noopener">Instagram</a>
        </div>
        <div>
          <h4>Connect</h4>
          <a href="mailto:info@maasaimarareserve.com">info@maasaimarareserve.com</a>
          <a href="connect.html">Get in touch</a>
        </div>
      </div>
      <div class="copy">
        <span>© 2026 The Maasai Mara Reserve</span>
        <span>
          <a href="#">Terms &amp; Conditions</a>
          <a href="#">Privacy Policy</a>
        </span>
      </div>
    </div>
  </footer>`;
  document.addEventListener('DOMContentLoaded',()=>{
    const navMount = document.getElementById('nav'); if(navMount) navMount.outerHTML = navHTML;
    const fMount = document.getElementById('footer'); if(fMount) fMount.outerHTML = footerHTML;
  });
})();
