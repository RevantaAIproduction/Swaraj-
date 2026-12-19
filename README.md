# Poolapalli Tractor Showroom

A React-powered Vite website for an independent local tractor showroom demonstration. It keeps the established showroom experience and its client-side enquiry flows while using React to mount the routed pages.

## Requirements

- Node.js 20.19 or later
- npm 10 or later

## Run locally

~~~text
npm install
npm run dev
~~~

Open the local address shown by Vite (normally http://localhost:5173). Use `npm start` for the same development server.

## Production build

~~~text
npm run build
npm run preview
~~~

## Checks

~~~text
npm test
~~~

The checks cover enquiry helpers, model filtering, local images and responsive styling. The site uses local assets and no external backend.

## Contact and location

Edit `public/data.js` to change the configured email, WhatsApp number, phone number or optional Google Maps directions URL. The contact details currently entered were supplied for this demo. WhatsApp uses the country code and digits only.

Enquiry forms prepare a message locally. The message is sent only when a visitor chooses to continue in WhatsApp; the site does not store it. District and mandal choices load based on the selected state and district when the location directory is reachable.

## Business accuracy

This is an independent demonstration. It does not claim manufacturer authorization, inventory, prices, awards, or unconfirmed facilities. Verify model configuration and availability before publication.

Showroom and delivery photos are illustrative and are not represented as the Poolapalli premises or customers. Review image and trademark rights before publishing commercially.
