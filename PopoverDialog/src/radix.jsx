// Та сама модалка на Radix Dialog (React).
import { createRoot } from "react-dom/client";
import * as Dialog from "@radix-ui/react-dialog";

function App() {
  return (
    <main>
      <h1>Кошик</h1>
      <button id="bg">Кнопка на фоні</button>
      <Dialog.Root>
        <Dialog.Trigger asChild><button id="trigger">Оформити замовлення</button></Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content className="content" aria-describedby={undefined}>
            <Dialog.Title>Оформлення</Dialog.Title>
            <form onSubmit={(e) => e.preventDefault()}>
              <label>Ім'я <input name="name" autoComplete="name" /></label>
              <label>Телефон <input name="phone" type="tel" autoComplete="tel" /></label>
              <div className="actions">
                <Dialog.Close asChild><button type="button">Скасувати</button></Dialog.Close>
                <button>Підтвердити</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
