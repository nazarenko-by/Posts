// Та сама форма на React Hook Form - для порівняння ваги.
import { createRoot } from "react-dom/client";
import { useForm } from "react-hook-form";
function Checkout() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ mode: "onTouched" });
  const courier = watch("courier");
  const n = Object.keys(errors).length;
  return (
    <form className="checkout" onSubmit={handleSubmit(() => {})}>
      <h1>Оформлення</h1>
      <label className="field">Ім'я<input {...register("name", { required: true, minLength: 2 })} />{errors.name && <span className="error">Мінімум 2 символи</span>}</label>
      <label className="field">Email<input type="email" {...register("email", { required: true, pattern: /\S+@\S+\.\S+/ })} />{errors.email && <span className="error">Перевір email</span>}</label>
      <label className="field">Телефон<input type="tel" {...register("phone", { required: true, pattern: /^\+380\d{9}$/ })} />{errors.phone && <span className="error">Формат +380XXXXXXXXX</span>}</label>
      <label className="check"><input type="checkbox" {...register("courier")} /> Кур'єром за адресою</label>
      {courier && <label className="field">Адреса<input {...register("address", { required: true })} /></label>}
      {n > 0 && <p className="summary">Виправ полів: {n}</p>}
      <button>Підтвердити</button>
    </form>
  );
}
createRoot(document.getElementById("root")).render(<Checkout />);
