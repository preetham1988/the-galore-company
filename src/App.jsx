import Nav from './scenes/Nav.jsx';
import Hero from './scenes/Hero.jsx';
import Icing from './scenes/Icing.jsx';
import Turntable from './scenes/Turntable.jsx';
import Autumn from './scenes/Autumn.jsx';
import Tiramisu from './scenes/Tiramisu.jsx';
import Cupcakes from './scenes/Cupcakes.jsx';
import Chocolate from './scenes/Chocolate.jsx';
import Loaves from './scenes/Loaves.jsx';
import Cheesecake from './scenes/Cheesecake.jsx';
import { Chef, Organic, Reviews } from './scenes/Chef.jsx';
import Order from './scenes/Order.jsx';

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Organic />
        <Icing />
        <Turntable />
        <Autumn />
        <Tiramisu />
        <Cupcakes />
        <Chocolate />
        <Loaves />
        <Cheesecake />
        <Chef />
        <Reviews />
        <Order />
      </main>
    </>
  );
}
