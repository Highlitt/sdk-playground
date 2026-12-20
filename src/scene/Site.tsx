import type { PlacementRow, SceneId } from '../model/state'
import { PRODUCTS, dunes } from './artwork'
import type { Product } from './artwork'
import { Icons } from './Icons'
import { Slot } from './Slot'

interface SceneProps {
  scene: SceneId
  rows: readonly PlacementRow[]
  outlines: boolean
}

function ProductGrid({ products, rail }: { products: readonly Product[]; rail?: boolean }) {
  return (
    <div className={rail ? 's-grid s-rail' : 's-grid'}>
      {products.map((product) => (
        <div className="s-card" key={product.name}>
          <div className="s-art" dangerouslySetInnerHTML={{ __html: product.art }} />
          <span>{product.name}</span>
          <span className="s-price">{product.price}</span>
        </div>
      ))}
    </div>
  )
}

function Header() {
  return (
    <>
      <div className="s-announce">Free delivery across the UAE on orders over AED 300</div>
      <header className="s-header">
        <div className="s-wrap">
          <span className="s-logo">LIWAN</span>
          <nav className="s-nav">
            <span>Women</span>
            <span>Men</span>
            <span>Home</span>
            <span>Beauty</span>
          </nav>
          <div className="s-icons">
            <Icons names={['search', 'user', 'bag']} />
          </div>
        </div>
      </header>
    </>
  )
}

function Footer() {
  return (
    <footer className="s-footer">
      <div className="s-wrap">
        <div>
          <span className="s-logo">LIWAN</span>
          <span>A sample storefront for trying Highlit placements.</span>
        </div>
        <div>
          <strong>Shop</strong>
          <span>Women</span>
          <span>Men</span>
          <span>Home</span>
        </div>
        <div>
          <strong>Help</strong>
          <span>Delivery</span>
          <span>Returns</span>
        </div>
        <div>
          <strong>Company</strong>
          <span>About</span>
          <span>Careers</span>
        </div>
      </div>
    </footer>
  )
}

function HomeScene({ scene, rows, outlines }: SceneProps) {
  const slot = { scene, rows, outlines }
  return (
    <>
      <Header />
      <div className="s-wrap">
        <Slot position="top" pad {...slot} />
      </div>
      <section className="s-hero">
        <div className="s-wrap">
          <div className="s-hero-copy">
            <span className="s-eyebrow">Summer ’26 collection</span>
            <h1>Made for long, golden evenings</h1>
            <p className="s-lead">
              Washed linen, soft leather and scents that stay. Designed in Dubai, made in small
              batches.
            </p>
            <span className="s-btn">Shop the collection</span>
          </div>
          <div>
            <Slot position="featured" {...slot} />
            <div
              className="slot-fallback s-hero-art"
              dangerouslySetInnerHTML={{ __html: dunes() }}
            />
          </div>
        </div>
      </section>
      <section className="s-perks">
        <div className="s-wrap">
          <span>Same-day delivery in Dubai</span>
          <span>Free returns within 30 days</span>
          <span>Pay in 4, interest-free</span>
        </div>
      </section>
      <section className="s-section s-wrap">
        <div className="s-section-head">
          <h2>Bestsellers</h2>
          <span className="s-muted">View all</span>
        </div>
        <ProductGrid products={PRODUCTS} />
      </section>
      <section className="s-wrap">
        <Slot position="inline" pad {...slot} />
      </section>
      <section className="s-section s-wrap">
        <div className="s-section-head">
          <h2>New in</h2>
        </div>
        <ProductGrid products={[...PRODUCTS].reverse()} rail />
      </section>
      <Footer />
    </>
  )
}

function ProductScene({ scene, rows, outlines }: SceneProps) {
  const slot = { scene, rows, outlines }
  const dress = PRODUCTS[0]
  const art = dress?.art ?? ''
  return (
    <>
      <Header />
      <div className="s-wrap">
        <div className="s-crumbs">Home / Women / Dresses</div>
        <div className="s-pdp">
          <div className="s-art" dangerouslySetInnerHTML={{ __html: art }} />
          <div className="s-info">
            <h1>Sahel linen dress</h1>
            <span className="s-price">AED 420</span>
            <p className="s-lead">
              A slip dress in washed linen with a soft A-line. Breathable, lined to the knee, made
              for evenings by the water.
            </p>
            <div className="s-sizes">
              <span>XS</span>
              <span>S</span>
              <span className="on">M</span>
              <span>L</span>
              <span>XL</span>
            </div>
            <span className="s-btn">Add to bag</span>
            <div className="s-block">
              <h2>See it styled</h2>
              <p className="s-muted">Real outfits from the team.</p>
              <Slot position="top" pad {...slot} />
            </div>
            <div className="s-block">
              <h2>Delivery & returns</h2>
              <p className="s-muted">
                Order before 2 pm for same-day delivery in Dubai. Free returns within 30 days.
              </p>
            </div>
          </div>
        </div>
        <div className="s-section">
          <Slot position="featured" {...slot} />
        </div>
        <section className="s-section">
          <div className="s-section-head">
            <h2>You may also like</h2>
          </div>
          <ProductGrid products={PRODUCTS.slice(1)} rail />
        </section>
        <Slot position="inline" pad {...slot} />
      </div>
      <Footer />
    </>
  )
}

function Post({
  who,
  place,
  art,
  caption,
  likes,
  when,
}: {
  who: string
  place: string
  art: string
  caption: string
  likes: string
  when: string
}) {
  return (
    <article className="s-post">
      <div className="s-post-head">
        <span className="s-avatar" />
        <span className="s-post-who">
          <strong>{who}</strong>
          <span>{place}</span>
        </span>
        <span className="s-post-more">
          <Icons names={['more']} />
        </span>
      </div>
      <div className="s-art" dangerouslySetInnerHTML={{ __html: art }} />
      <div className="s-actions">
        <Icons names={['heart', 'chat', 'send']} />
        <span className="s-actions-end">
          <Icons names={['bookmark']} />
        </span>
      </div>
      <p className="s-likes">{likes} likes</p>
      <p className="s-caption">
        <strong>{who}</strong> {caption}
      </p>
      <p className="s-when">{when}</p>
    </article>
  )
}

function FeedScene({ scene, rows, outlines }: SceneProps) {
  const slot = { scene, rows, outlines }
  const perfume = PRODUCTS[2]
  const shirt = PRODUCTS[1]
  return (
    <div className="s-app">
      <div className="s-appbar">
        <strong>Feed</strong>
        <span className="s-appbar-icons">
          <Icons names={['heart', 'send']} />
        </span>
      </div>
      <Slot position="top" pad {...slot} />
      <Post
        who="liwan.studio"
        place="Al Qudra, Dubai"
        art={dunes()}
        caption="Golden hour at the dunes, wearing the Sahel dress."
        likes="1,284"
        when="2 hours ago"
      />
      <Slot position="featured" pad {...slot} />
      <Post
        who="noor.styles"
        place="Jumeirah"
        art={perfume?.art ?? ''}
        caption="The one scent I reach for every evening."
        likes="642"
        when="5 hours ago"
      />
      <Slot position="inline" pad {...slot} />
      <Post
        who="omar.h"
        place="Abu Dhabi"
        art={shirt?.art ?? ''}
        caption="Linen season is officially open."
        likes="318"
        when="Yesterday"
      />
      <nav className="s-tabbar">
        <Icons names={['home', 'search', 'plus', 'heart', 'user']} />
      </nav>
    </div>
  )
}

export function Site({
  scene,
  rows,
  outlines,
  rtl,
}: {
  scene: SceneId
  rows: readonly PlacementRow[]
  outlines: boolean
  rtl: boolean
}) {
  const props = { scene, rows, outlines }
  return (
    <div className="site" dir={rtl ? 'rtl' : 'ltr'}>
      {scene === 'home' ? <HomeScene {...props} /> : null}
      {scene === 'product' ? <ProductScene {...props} /> : null}
      {scene === 'feed' ? <FeedScene {...props} /> : null}
    </div>
  )
}
