import React, { useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import homePage from './legacy/home.html?raw';
import callbackPage from './legacy/callback.html?raw';
import demoPage from './legacy/demo.html?raw';
import feedbackPage from './legacy/service-feedback.html?raw';
import termsPage from './legacy/terms.html?raw';

function readPage(source) {
  const parsed = new DOMParser().parseFromString(source, 'text/html');
  parsed.body.querySelectorAll('script').forEach(script => script.remove());
  return {
    title: parsed.title,
    description: parsed.querySelector('meta[name="description"]')?.content,
    bodyClass: parsed.body.className,
    content: Array.from(parsed.body.childNodes),
  };
}

const reactAttributeNames = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly',
  maxlength: 'maxLength', minlength: 'minLength', autocomplete: 'autoComplete',
  colspan: 'colSpan', rowspan: 'rowSpan', fetchpriority: 'fetchPriority',
  crossorigin: 'crossOrigin', referrerpolicy: 'referrerPolicy', viewbox: 'viewBox',
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin',
};

function toReactNode(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const props = { key };
  for (const attribute of node.attributes) {
    const name = attribute.name.toLowerCase();
    const prop = reactAttributeNames[name] || name;
    if (name === 'checked') props.defaultChecked = true;
    else if (name === 'selected') props.defaultSelected = true;
    else if (name === 'disabled' || name === 'hidden' || name === 'required' || name === 'multiple' || name === 'open' || name === 'autofocus') props[prop] = true;
    else props[prop] = attribute.value;
  }
  const children = Array.from(node.childNodes).map((child, index) => toReactNode(child, index));
  return React.createElement(node.tagName.toLowerCase(), props, ...children);
}

function PageView({ source }) {
  const page = useMemo(() => readPage(source), [source]);
  useEffect(() => {
    document.title = page.title || 'Poolapalli Tractor Showroom';
    document.body.className = page.bodyClass;
    const description = document.querySelector('meta[name="description"]');
    if (page.description && description) description.content = page.description;

    if (location.pathname === '/' || location.pathname === '/index.html') {
      import('./legacy/app.js');
    } else if (location.pathname === '/callback.html' || location.pathname === '/demo.html') {
      import('./legacy/lead-form.js');
    } else if (location.pathname === '/service-feedback.html') {
      import('./legacy/feedback.js');
    }

    return () => { document.body.className = ''; };
  }, [page]);

  return <div className="react-page">{page.content.map((node, index) => toReactNode(node, index))}</div>;
}

function ShowroomPage() { return <PageView source={homePage} />; }
function DealershipFooter() {
  return <footer className="site-footer lead-footer">
    <div className="wrap footer-columns">
      <div className="footer-brand"><strong className="footer-name">Poolapalli Tractor Showroom</strong><p>Independent local showroom demo<br />Gopi · Owner / contact person</p></div>
      <div className="footer-column"><h2>Company</h2><a href="/#about">Overview</a><a href="/#showroom">Showroom</a><a href="/#farming">Farming applications</a></div>
      <div className="footer-column"><h2>Products</h2><a href="/#tractors">Lightweight compact tractors</a><a href="/#tractors">Protek tractors</a><a href="/#tractors">15–70 HP range</a><a href="/#enquiry">8200 Combine Harvester</a></div>
      <div className="footer-column"><h2>Connect</h2><a href="https://www.google.com/maps/search/?api=1&query=Poolapalli%20Y%20Junction%2C%20Andhra%20Pradesh%2C%20India" target="_blank" rel="noreferrer">Poolapalli Y Junction ↗</a><a href="https://play.google.com/store/apps/details?id=com.swaraj.customer" target="_blank" rel="noreferrer">Download Mera Swaraj app ↗</a></div>
      <div className="footer-column footer-contact-column"><h2>Contact us</h2><span>Poolapalli Y Junction,<br />Andhra Pradesh, India</span><a href="tel:+919014719422">Dealer: +91 90147 19422</a><a href="mailto:tharun.esta@revantaai.com">tharun.esta@revantaai.com</a><span className="head-office"><b>Swaraj Head Office</b><br />Swaraj Division, Mahindra &amp; Mahindra Ltd.<br />Phase IV, Industrial Area, S.A.S Nagar (Mohali), Punjab -160055</span><a href="tel:18004250735">Swaraj toll-free: 1800 425 0735</a></div>
      <div className="footer-column"><h2>Follow us</h2><a href="https://www.swarajtractors.com/" target="_blank" rel="noreferrer">Swaraj Tractors ↗</a><span>Local showroom social links are not configured.</span></div>
    </div>
    <div className="wrap footer-bottom"><span>Independent dealership demo · Images are illustrative.</span><nav aria-label="Legal links"><a href="/terms.html">Terms &amp; conditions</a><a href="https://www.swarajtractors.com/terms-of-use" target="_blank" rel="noreferrer">Swaraj official terms ↗</a></nav><a href="#main">Back to top ↑</a></div>
  </footer>;
}

function EnquiryPage({ source }) { return <><PageView source={source} /><DealershipFooter /></>; }
function CallBackPage() { return <EnquiryPage source={callbackPage} />; }
function DemoPage() { return <EnquiryPage source={demoPage} />; }
function ServiceFeedbackPage() { return <EnquiryPage source={feedbackPage} />; }
function TermsPage() { return <EnquiryPage source={termsPage} />; }

function App() {
  switch (location.pathname) {
    case '/callback.html': return <CallBackPage />;
    case '/demo.html': return <DemoPage />;
    case '/service-feedback.html': return <ServiceFeedbackPage />;
    case '/terms.html': return <TermsPage />;
    default: return <ShowroomPage />;
  }
}

createRoot(document.getElementById('root')).render(<App />);
