import type { ComponentPropsWithRef } from "react";
import styles from "./Button.module.css";

type Props = ComponentPropsWithRef<"button"> & {
	variant?: "secondary" | "primary" | "danger" | "plain";
};

export function Button({
	variant = "secondary",
	className,
	type = "button",
	...props
}: Props) {
	const variantClass = variant === "plain" ? undefined : styles[variant];
	const classes = [styles.button, variantClass, className]
		.filter(Boolean)
		.join(" ");

	return <button {...props} className={classes} type={type} />;
}
