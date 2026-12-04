import { o as __toESM } from "../_runtime.mjs";
import { U as isRedirect, b as require_jsx_runtime, q as require_react, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ClipboardList, i as LayoutDashboard, n as Plus, o as Camera, r as MapPin } from "../_libs/lucide-react.mjs";
import { i as etiquetaMes, n as Route, r as crearVisita } from "./router-DPC-ZzWW.mjs";
import { a as Bar, i as CartesianGrid, n as YAxis, o as ResponsiveContainer, r as XAxis, s as Tooltip, t as BarChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CeD9cTjt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
function Home() {
	const data = Route.useLoaderData();
	const router = useRouter();
	const [vista, setVista] = (0, import_react.useState)("panel");
	const [contratoId, setContratoId] = (0, import_react.useState)("todos");
	const [seleccion, setSeleccion] = (0, import_react.useState)(null);
	const visitas = (0, import_react.useMemo)(() => data.visitas.filter((v) => contratoId === "todos" || v.idContrato === contratoId), [data.visitas, contratoId]);
	const porMes = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const row of data.porMes) {
			if (contratoId !== "todos" && row.idContrato !== contratoId) continue;
			const cur = map.get(row.anioMes) ?? {
				mes: etiquetaMes(row.anioMes),
				visitas: 0,
				fotos: 0
			};
			cur.visitas += row.total;
			cur.fotos += row.fotos;
			map.set(row.anioMes, cur);
		}
		return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
	}, [data.porMes, contratoId]);
	const conteo = (tipo) => visitas.filter((v) => v.tipo === tipo).length;
	const mesActual = visitas.filter((v) => v.anioMes === "2026-10").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-line bg-primary text-primary-ink",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold tracking-wide text-primary-ink/80",
						children: "Unidad de Gestión Ambiental Municipal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl leading-none",
						children: "Seguimiento de visitas"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-w-56 flex-col gap-1 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-primary-ink/80",
							children: "Contrato"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-11 rounded-xl bg-surface px-3 text-ink",
							value: contratoId,
							onChange: (e) => setContratoId(e.target.value === "todos" ? "todos" : Number(e.target.value)),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "todos",
								children: "Todos los contratos"
							}), data.contratos.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: c.id,
								children: [
									c.numero,
									" · ",
									c.ingeniero
								]
							}, c.id))]
						})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tab, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { size: 18 }),
							active: vista === "panel",
							onClick: () => setVista("panel"),
							children: "Panel"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tab, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 18 }),
							active: vista === "registrar",
							onClick: () => setVista("registrar"),
							children: "Nueva visita"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tab, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { size: 18 }),
							active: vista === "informe",
							onClick: () => setVista("informe"),
							children: "Informe"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-4 py-6",
				children: [
					vista === "panel" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3 lg:grid-cols-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
										label: "Visitas",
										value: visitas.length
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
										label: "Oct 2026",
										value: mesActual
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
										label: "Lavaderos",
										value: conteo("Lavadero")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
										label: "Montallantas",
										value: conteo("Montallantas")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
										label: "Restaurantes",
										value: conteo("Restaurante")
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 lg:grid-cols-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "rounded-[var(--radius-card)] border border-line bg-surface p-4 lg:col-span-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-xl",
										children: "Visitas por mes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3 h-64",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
											width: "100%",
											height: "100%",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
												data: porMes,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
														stroke: "#e3dccf",
														vertical: false
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
														dataKey: "mes",
														tick: {
															fill: "#5c6b63",
															fontSize: 12
														},
														axisLine: false,
														tickLine: false
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
														allowDecimals: false,
														tick: {
															fill: "#5c6b63",
															fontSize: 12
														},
														axisLine: false,
														tickLine: false,
														width: 28
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
														dataKey: "visitas",
														fill: "#1f6b4a",
														radius: [
															6,
															6,
															0,
															0
														]
													})
												]
											})
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mapa, {
									visitas,
									onPick: setSeleccion
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lista, {
								visitas,
								onPick: setSeleccion
							})
						]
					}),
					vista === "registrar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Formulario, {
						data,
						onSaved: async () => {
							await router.invalidate();
							setVista("panel");
						}
					}),
					vista === "informe" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Informe, {
						visitas,
						porMes: data.porMes,
						contratoId
					})
				]
			}),
			seleccion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detalle, {
				visita: seleccion,
				onClose: () => setSeleccion(null)
			})
		]
	});
}
function Tab({ children, active, onClick, icon }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: `inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${active ? "bg-primary text-primary-ink" : "bg-surface text-ink border border-line"}`,
		children: [icon, children]
	});
}
function Kpi({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-3xl tabular-nums leading-none text-ink",
			children: value
		})]
	});
}
function Lista({ visitas, onPick }) {
	if (visitas.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted",
		children: "No hay visitas para este contrato."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-left text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
				className: "bg-bg text-muted",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Fecha"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 font-semibold",
						children: "Actividad"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "hidden px-4 py-3 font-semibold md:table-cell",
						children: "Tipo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "hidden px-4 py-3 font-semibold sm:table-cell",
						children: "Contrato"
					})
				] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: visitas.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-t border-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-4 py-3 tabular-nums",
						children: v.fecha
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-left font-semibold text-primary",
							onClick: () => onPick(v),
							children: v.objeto
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: v.predio ?? v.beneficiario
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "hidden px-4 py-3 md:table-cell",
						children: v.tipo ?? "Otro"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "hidden px-4 py-3 sm:table-cell",
						children: v.numeroContrato
					})
				]
			}, v.id)) })]
		})
	});
}
function Mapa({ visitas, onPick }) {
	const puntos = visitas.filter((v) => v.latitud != null && v.longitud != null);
	const lats = puntos.map((p) => p.latitud);
	const lngs = puntos.map((p) => p.longitud);
	const minLat = Math.min(...lats);
	const maxLat = Math.max(...lats);
	const minLng = Math.min(...lngs);
	const maxLng = Math.max(...lngs);
	const spanLat = maxLat - minLat || 1;
	const spanLng = maxLng - minLng || 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-[var(--radius-card)] border border-line bg-surface p-4 lg:col-span-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { size: 18 }), " Puntos"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative mt-3 h-64 overflow-hidden rounded-xl bg-[#e7f0ea]",
				children: puntos.map((p) => {
					const left = (p.longitud - minLng) / spanLng * 78 + 8;
					const top = (1 - (p.latitud - minLat) / spanLat) * 74 + 8;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						title: p.predio ?? p.objeto,
						onClick: () => onPick(p),
						className: "absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-primary",
						style: {
							left: `${left}%`,
							top: `${top}%`
						}
					}, p.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [puntos.length, " visitas con coordenada"]
			})
		]
	});
}
function Informe({ visitas, porMes, contratoId }) {
	const [modo, setModo] = (0, import_react.useState)("mes");
	const [fecha, setFecha] = (0, import_react.useState)("2026-03-06");
	const meses = porMes.filter((r) => contratoId === "todos" || r.idContrato === contratoId);
	const delDia = visitas.filter((v) => v.fecha === fecha);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex rounded-full border border-line bg-surface p-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `h-10 rounded-full px-4 text-sm font-semibold ${modo === "mes" ? "bg-primary text-primary-ink" : ""}`,
					onClick: () => setModo("mes"),
					children: "Por mes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `h-10 rounded-full px-4 text-sm font-semibold ${modo === "fecha" ? "bg-primary text-primary-ink" : ""}`,
					onClick: () => setModo("fecha"),
					children: "Por fecha"
				})]
			}), modo === "fecha" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mb-1 block text-muted",
					children: "Día"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "date",
					value: fecha,
					onChange: (e) => setFecha(e.target.value),
					className: "h-11 rounded-xl border border-line bg-surface px-3"
				})]
			})]
		}), modo === "mes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-[var(--radius-card)] border border-line bg-surface",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full min-w-[640px] text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "bg-bg text-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
						"Mes",
						"Contrato",
						"Visitas",
						"Lavaderos",
						"Montallantas",
						"Restaurantes",
						"Otros",
						"Fotos"
					].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-3 font-semibold",
						children: h
					}, h)) })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: meses.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-line",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3",
							children: etiquetaMes(r.anioMes)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3",
							children: r.numeroContrato
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3 tabular-nums",
							children: r.total
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3 tabular-nums",
							children: r.lavaderos
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3 tabular-nums",
							children: r.montallantas
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3 tabular-nums",
							children: r.restaurantes
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3 tabular-nums",
							children: r.otros
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-3 tabular-nums",
							children: r.fotos
						})
					]
				}, `${r.anioMes}-${r.idContrato}`)) })]
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					delDia.length,
					" visita",
					delDia.length === 1 ? "" : "s",
					" el ",
					fecha
				]
			}), delDia.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-[var(--radius-card)] border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							v.numeroContrato,
							" · ",
							v.ingeniero
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xl",
						children: v.objeto
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						v.predio,
						" · ",
						v.tipo,
						" · ",
						v.municipio
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-pretty",
						children: v.descripcion
					}),
					v.recomendaciones && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: ["Recomendación: ", v.recomendaciones]
					})
				]
			}, v.id))]
		})]
	});
}
function Formulario({ data, onSaved }) {
	const guardar = useServerFn(crearVisita);
	const [predioModo, setPredioModo] = (0, import_react.useState)("existente");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [fotoNombre, setFotoNombre] = (0, import_react.useState)("");
	const [fotoData, setFotoData] = (0, import_react.useState)("");
	async function onSubmit(e) {
		e.preventDefault();
		setError("");
		const form = new FormData(e.currentTarget);
		setBusy(true);
		try {
			await guardar({ data: {
				idContrato: Number(form.get("contrato")),
				idPredio: predioModo === "existente" ? Number(form.get("predio")) : null,
				predioNuevo: String(form.get("predioNuevo") ?? ""),
				tipoNuevo: String(form.get("tipoNuevo") ?? "Otro"),
				municipioNuevo: String(form.get("municipioNuevo") ?? ""),
				fecha: String(form.get("fecha") ?? ""),
				objeto: String(form.get("objeto") ?? ""),
				beneficiario: String(form.get("beneficiario") ?? ""),
				lugar: String(form.get("lugar") ?? ""),
				descripcion: String(form.get("descripcion") ?? ""),
				recomendaciones: String(form.get("recomendaciones") ?? ""),
				latitud: String(form.get("latitud") ?? ""),
				longitud: String(form.get("longitud") ?? ""),
				fotoNombre,
				fotoData
			} });
			await onSaved();
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo guardar.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit,
		className: "mx-auto max-w-2xl space-y-4 rounded-[var(--radius-card)] border border-line bg-surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-2xl",
				children: "Registrar récord"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Los datos quedan en la base y actualizan el panel y el informe."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
				label: "Contrato",
				name: "contrato",
				as: "select",
				children: data.contratos.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: c.id,
					children: [
						c.numero,
						" · ",
						c.ingeniero
					]
				}, c.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `h-10 rounded-full px-4 text-sm font-semibold ${predioModo === "existente" ? "bg-primary text-primary-ink" : "border border-line"}`,
					onClick: () => setPredioModo("existente"),
					children: "Predio existente"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `h-10 rounded-full px-4 text-sm font-semibold ${predioModo === "nuevo" ? "bg-primary text-primary-ink" : "border border-line"}`,
					onClick: () => setPredioModo("nuevo"),
					children: "Predio nuevo"
				})]
			}),
			predioModo === "existente" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
				label: "Predio",
				name: "predio",
				as: "select",
				children: data.predios.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: p.id,
					children: [
						p.nombre,
						" · ",
						p.tipo
					]
				}, p.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
						label: "Nombre del predio",
						name: "predioNuevo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
						label: "Tipo",
						name: "tipoNuevo",
						as: "select",
						children: data.tipos.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
						label: "Municipio",
						name: "municipioNuevo"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Fecha",
					name: "fecha",
					type: "date",
					required: true,
					defaultValue: "2026-10-20"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Beneficiario",
					name: "beneficiario"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
				label: "Objeto de la actividad",
				name: "objeto",
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
				label: "Lugar",
				name: "lugar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
				label: "Actividades desarrolladas",
				name: "descripcion",
				as: "textarea"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
				label: "Recomendaciones",
				name: "recomendaciones",
				as: "textarea"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Latitud",
					name: "latitud",
					placeholder: "5.3378"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Longitud",
					name: "longitud",
					placeholder: "-72.3959"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mb-1 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { size: 16 }), " Evidencia fotográfica"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: "image/*",
					className: "block w-full text-sm",
					onChange: (e) => {
						const file = e.target.files?.[0];
						if (!file) return;
						if (file.size > 6e5) {
							setError("La foto debe pesar menos de 600 KB.");
							return;
						}
						const reader = new FileReader();
						reader.onload = () => {
							setFotoNombre(file.name);
							setFotoData(String(reader.result ?? ""));
						};
						reader.readAsDataURL(file);
					}
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: busy,
				className: "h-12 w-full rounded-xl bg-primary font-semibold text-primary-ink disabled:opacity-60",
				children: busy ? "Guardando…" : "Guardar visita"
			})
		]
	});
}
function Campo({ label, name, as, children, ...rest }) {
	const cls = "mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm font-semibold",
		children: [label, as === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			name,
			className: `${cls} h-11`,
			children
		}) : as === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			name,
			rows: 3,
			className: cls
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			name,
			className: `${cls} h-11`,
			...rest
		})]
	});
}
function Detalle({ visita, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-20 flex items-end justify-center bg-ink/40 p-3 sm:items-center",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "max-h-[90vh] w-full max-w-lg overflow-auto rounded-[var(--radius-card)] bg-surface p-5",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						visita.fecha,
						" · ",
						visita.numeroContrato
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-2xl",
					children: visita.objeto
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1",
					children: [
						visita.predio,
						" · ",
						visita.tipo
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-pretty",
					children: visita.descripcion
				}),
				visita.recomendaciones && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: visita.recomendaciones
				}),
				visita.foto && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: visita.foto,
					alt: "Evidencia de la visita",
					className: "mt-4 w-full rounded-xl"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "mt-4 h-11 rounded-xl border border-line px-4 font-semibold",
					children: "Cerrar"
				})
			]
		})
	});
}
//#endregion
export { Home as component };
