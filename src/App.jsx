import { useState } from 'react';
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
import Menu from './scenes/Menu.jsx';
import { Chef, Organic, Reviews } from './scenes/Chef.jsx';
import Order from './scenes/Order.jsx';

export default function App() {
  const [picked, setPicked] = useState([]);
  const toggle = (name) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));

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
        <Menu picked={picked} toggle={toggle} />
        <Chef />
        <Reviews />
        <Order picked={picked} toggle={toggle} />
      </main>
    </>
  );
}
