import type { Page } from 'vibium'

export const AUT = process.env.AUT_BASE_URL || 'https://automation-exercise.daisyladybug.com'

const CATALOG = `
  <h1>Catalog</h1>
  <ul></ul>
  <p id="status">Loading</p>
  <script>
    fetch('/api/products')
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json() })
      .then(products => {
        document.querySelector('ul').innerHTML = products.map(p => '<li>' + p.name + '</li>').join('')
        document.querySelector('#status').textContent = products.length ? 'Ready' : 'No products found'
      })
      .catch(() => { document.querySelector('#status').textContent = 'Could not load products' })
  </script>`

// The shop's products are built into its own code, so it never asks a server for them.
// This small page does, which gives us a request to fake.
export async function serveCatalog(page: Page) {
  await page.route('**/catalog', route => route.fulfill({ status: 200, contentType: 'text/html', body: CATALOG }))
}
