function TabButton({ active, onClick, children, disabled }: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      type="button"
      onClick={onClick}
      className={["px-4 py-3 text-base font-medium rounded-md transition cursor-pointer",
        active ? "bg-[#3f5a9a] text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
      ].join(" ")}>
      {children}
    </button>
  );
}

export default TabButton;