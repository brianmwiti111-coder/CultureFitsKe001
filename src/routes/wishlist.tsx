import { createFileRoute,Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/store/store-shell';
import { ProductCard } from '@/components/store/product-card';
import { useStore } from '@/components/store/store-context';
import { pageHead,storeQuery } from '@/lib/store-queries';
export const Route=createFileRoute('/wishlist')({head:()=>pageHead('Your Wishlist','Your saved CultureFitsKe jerseys and sportswear. Keep your favourite fits together.'),loader:({context})=>context.queryClient.ensureQueryData(storeQuery),component:Wishlist});
function Wishlist(){const {user,account}=useStore();const {data}=useSuspenseQuery(storeQuery);const products=data.products.filter(p=>account?.wishlist.includes(p.id));return <section className="store-container section"><span className="section-kicker">The ones you love</span><h1 className="page-title">YOUR WISHLIST</h1>{!user?<div className="empty-state"><h2>Your favourites, all together</h2><p>Log in to save the fits you love.</p><Button asChild><Link to="/auth">Log In</Link></Button></div>:products.length?<div className="product-grid mt-8">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<Empty kind="wishlist" title="A little room for favourites" text="Save a jersey that catches your eye."/>}</section>;}
