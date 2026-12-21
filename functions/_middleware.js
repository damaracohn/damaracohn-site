// Cloudflare Pages Function: rewrites the "Guides & Answers" nav dropdown
// on every HTML page from one central list, so adding or removing a guide
// or answer page is ONE edit here instead of one edit per HTML file.
//
// To add a new guide or answer page: add one <li> below (in the right spot)
// and commit this file. No other page on the site needs to change, and no
// separate Cloudflare dashboard step is needed: Pages auto-deploys this
// file the same way it deploys the HTML pages.
//
// This runs server-side (at Cloudflare's edge) before the response reaches
// any browser or search-engine crawler, so Google/Bing see plain, real
// HTML links here -- not something only visible after JavaScript runs.

const GUIDES_AND_ANSWERS_HTML = `
<li><a href="/faq">Ask Damara (FAQ)</a></li>
<li><a href="/coastal-insider-guide">Coastal Insider Guide</a></li>
<li><a href="/listing-playbook">Listing Playbook</a></li>
<li><a href="/the-real-delray-beach-guide">The Real Delray Beach Guide</a></li>
<li class="sub-label" role="presentation">Video Q&amp;A Guides</li>
<li><a href="/what-to-check-before-buying-a-home-in-south-florida">What to Check Before You Buy in Delray Beach or Boca Raton</a></li>
<li><a href="/how-to-win-an-offer-in-delray-beach-and-boca-raton">How to Win an Offer in Delray Beach and Boca Raton</a></li>
<li><a href="/waterfront-and-boating-home-buying-guide-delray-beach-boynton-beach">Waterfront and Boating Home Buying Guide</a></li>
<li><a href="/selling-your-home-in-delray-beach-and-boca-raton">Selling Your Home in Delray Beach and Boca Raton</a></li>
<li><a href="/delray-beach-vs-boca-raton-vs-boynton-beach">Delray Beach vs Boca Raton vs Boynton Beach</a></li>
<li><a href="/condo-buying-in-delray-beach-and-boca-raton-questions-answered">Buying a Condo: 11 Questions</a></li>
<li><a href="/is-now-a-good-time-to-buy-in-delray-beach-prices-and-market">Is Now a Good Time to Buy in Delray?</a></li>
<li><a href="/things-to-do-in-delray-beach-locals-guide">Things to Do in Delray Beach</a></li>
<li><a href="/boca-raton-home-buyer-questions-answered">Boca Raton Buyer Questions</a></li>
<li><a href="/ocean-ridge-hypoluxo-island-lantana-lake-worth-beach-buyer-guide">Ocean Ridge, Hypoluxo, Lantana, Lake Worth</a></li>
<li class="sub-label" role="presentation">Taxes, Insurance &amp; Downsizing</li>
<li><a href="/how-much-are-property-taxes-in-palm-beach-county">Property Taxes in Palm Beach County</a></li>
<li><a href="/how-does-save-our-homes-portability-work">Save Our Homes Portability</a></li>
<li><a href="/do-seniors-pay-property-taxes-in-florida">Do Seniors Pay Property Taxes?</a></li>
<li><a href="/why-is-homeowners-insurance-so-expensive-in-florida">Why Florida Insurance Costs So Much</a></li>
<li><a href="/how-to-lower-homeowners-insurance-in-florida">How to Lower Homeowners Insurance</a></li>
<li><a href="/should-i-sell-my-house-and-buy-a-condo-in-florida">Should I Sell My House and Buy a Condo?</a></li>
<li class="sub-label" role="presentation">Relocation Guides</li>
<li><a href="/moving-to-palm-beach-county-florida">Moving to Palm Beach County: Start Here</a></li>
<li><a href="/moving-to-south-florida-timeline">Moving Timeline: What to Do and When</a></li>
<li><a href="/moving-from-california-to-delray-beach">Moving from California to Delray Beach</a></li>
<li><a href="/moving-from-chicago-illinois-to-delray-beach">Moving from Chicago &amp; Illinois to Delray Beach</a></li>
<li><a href="/moving-from-connecticut-to-delray-beach">Moving from Connecticut to Delray Beach</a></li>
<li><a href="/moving-from-dc-maryland-virginia-to-delray-beach">Moving from the DC Metro Area to Delray Beach</a></li>
<li><a href="/moving-from-massachusetts-boston-to-delray-beach">Moving from Massachusetts &amp; Boston to Delray Beach</a></li>
<li><a href="/moving-from-michigan-detroit-to-delray-beach">Moving from Michigan &amp; Detroit to Delray Beach</a></li>
<li><a href="/moving-from-new-jersey-to-delray-beach">Moving from New Jersey to Delray Beach</a></li>
<li><a href="/moving-from-new-york-to-delray-beach">Moving from New York to Delray Beach</a></li>
<li class="sub-label" role="presentation">Delray Beach Questions</li>
<li><a href="/best-delray-beach-neighborhood-for-me">Best Delray Neighborhood for Me</a></li>
<li><a href="/best-delray-beach-happy-hours">Best Happy Hours</a></li>
<li><a href="/delray-beach-nightlife">Delray Beach Nightlife</a></li>
<li><a href="/does-brightline-stop-in-delray-beach">Does Brightline Stop in Delray?</a></li>
<li><a href="/delray-beach-55-plus-communities">55+ Communities in Delray Beach</a></li>
<li><a href="/is-delray-beach-expensive">Is Delray Beach Expensive?</a></li>
<li><a href="/best-delray-beach-restaurants-locals-go">Restaurants Locals Go To</a></li>
<li><a href="/where-to-stay-in-delray-beach-house-hunting">Where to Stay While House Hunting</a></li>
<li class="sub-label" role="presentation">Boca Raton Questions</li>
<li><a href="/how-much-are-hoa-fees-in-boca-raton">HOA Fees in Boca Raton</a></li>
<li><a href="/is-boca-raton-expensive">Is Boca Raton Expensive?</a></li>
`.trim();

class GuidesDropdownRewriter {
  constructor() {
    this.buttonTextBuffer = '';
    this.nextSubMenuIsGuides = false;
  }

  // Each page has 4 dropdown buttons with the same classes (About & Contact,
  // Buy & Sell, Guides & Answers, Towns & Neighborhoods) -- we track each
  // button's own text so we know which one we're looking at.
  onButtonElement() {
    this.buttonTextBuffer = '';
  }

  onButtonText(text) {
    this.buttonTextBuffer += text.text;
    if (text.lastInTextNode) {
      this.nextSubMenuIsGuides = this.buttonTextBuffer.includes('Guides');
    }
  }

  // The <ul class="sub-menu"> immediately following a "Guides & Answers"
  // button gets its contents replaced. Every other dropdown's menu
  // (About & Contact, Buy & Sell, Towns & Neighborhoods) is left untouched.
  onSubMenuElement(element) {
    if (this.nextSubMenuIsGuides) {
      element.setInnerContent(GUIDES_AND_ANSWERS_HTML, { html: true });
      this.nextSubMenuIsGuides = false;
    }
  }
}

export async function onRequest(context) {
  const response = await context.next();

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    // Leave sitemap.xml, nav.js, images, the IndexNow key file, etc. untouched.
    return response;
  }

  const rewriter = new GuidesDropdownRewriter();

  return new HTMLRewriter()
    .on('button.sub-toggle', {
      element: () => rewriter.onButtonElement(),
      text: (text) => rewriter.onButtonText(text),
    })
    .on('ul.sub-menu', {
      element: (element) => rewriter.onSubMenuElement(element),
    })
    .transform(response);
}
