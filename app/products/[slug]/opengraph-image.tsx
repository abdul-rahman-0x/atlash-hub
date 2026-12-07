import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/lib/products/product-select";

export const alt = "Atlash Hub — Verified Developer Tool";
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = "image/png";

const compactFormatter = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
});

export default async function Image({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const product = await getProductBySlug(slug);

    // Fallback branded OG card if missing or unapproved (never leak pending/rejected titles)
    if (!product || product.status !== "approved") {
        return new ImageResponse(
            (
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#FAF9F6",
                        padding: "48px",
                        fontFamily: "sans-serif",
                    }}>
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            backgroundColor: "#F7F7F2",
                            border: "4px solid #0F201D",
                            boxShadow: "10px 10px 0px #0F201D",
                            padding: "56px",
                        }}>
                        <div
                            style={{
                                display: "flex",
                                fontSize: "20px",
                                fontWeight: 900,
                                letterSpacing: "0.18em",
                                color: "#0F201D",
                            }}>
                            ATLASH HUB
                        </div>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "18px",
                            }}>
                            <div
                                style={{
                                    display: "flex",
                                    fontSize: "54px",
                                    fontWeight: 900,
                                    color: "#0F201D",
                                    lineHeight: 1.1,
                                }}>
                                Curated Developer Tools Directory
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    fontSize: "26px",
                                    color: "#4A5553",
                                }}>
                                Human-verified developer utilities, libraries,
                                and micro-SaaS.
                            </div>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                fontSize: "20px",
                                fontWeight: 700,
                                color: "#0F201D",
                            }}>
                            atlash-hub.vercel.app
                        </div>
                    </div>
                </div>
            ),
            { ...size },
        );
    }

    const tier =
        product.voteCount >= 500
            ? { label: "TRENDING", bg: "#FAC9C2" }
            : product.voteCount >= 100
                ? { label: "COMMUNITY PICK", bg: "#D7E5F4" }
                : { label: "NEW LAUNCH", bg: "#D2ECDB" };

    const visibleTags = (product.tags ?? []).slice(0, 3);
    const votesLabel = `${compactFormatter.format(product.voteCount)} ${product.voteCount === 1 ? "VOTE" : "VOTES"
        }`;

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#FAF9F6",
                    padding: "44px",
                    fontFamily: "sans-serif",
                }}>
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        backgroundColor: "#F7F7F2",
                        border: "4px solid #0F201D",
                        boxShadow: "10px 10px 0px #0F201D",
                        padding: "48px 52px",
                    }}>
                    {/* Top Row: Badges + Brand */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                        }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "14px",
                            }}>
                            <div
                                style={{
                                    display: "flex",
                                    backgroundColor: tier.bg,
                                    border: "2px solid #0F201D",
                                    padding: "8px 16px",
                                    fontSize: "16px",
                                    fontWeight: 900,
                                    color: "#0F201D",
                                    letterSpacing: "0.08em",
                                }}>
                                {tier.label}
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    backgroundColor: "#FFFFFF",
                                    border: "2px solid #0F201D",
                                    padding: "8px 16px",
                                    fontSize: "16px",
                                    fontWeight: 800,
                                    color: "#0F201D",
                                }}>
                                VERIFIED ON ATLASH HUB
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                backgroundColor: "#0F201D",
                                color: "#FFFFFF",
                                padding: "10px 18px",
                                fontSize: "18px",
                                fontWeight: 900,
                                letterSpacing: "0.06em",
                                boxShadow: "4px 4px 0px #E97B77",
                            }}>
                            ▲ {votesLabel}
                        </div>
                    </div>

                    {/* Center: Product Name + Tagline */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px",
                            marginTop: "12px",
                        }}>
                        <div
                            style={{
                                display: "flex",
                                fontSize: product.name.length > 26 ? "50px" : "60px",
                                fontWeight: 900,
                                color: "#0F201D",
                                lineHeight: 1.08,
                                letterSpacing: "-0.02em",
                            }}>
                            {product.name}
                        </div>

                        {product.tagline && (
                            <div
                                style={{
                                    display: "flex",
                                    fontSize: "28px",
                                    fontWeight: 600,
                                    color: "#4A5553",
                                    lineHeight: 1.35,
                                    maxWidth: "960px",
                                }}>
                                {product.tagline}
                            </div>
                        )}
                    </div>

                    {/* Bottom Row: Tags + URL */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderTop: "2px solid rgba(15, 32, 29, 0.14)",
                            paddingTop: "24px",
                            width: "100%",
                        }}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                            }}>
                            {visibleTags.map((tag) => (
                                <div
                                    key={tag}
                                    style={{
                                        display: "flex",
                                        backgroundColor: "#FFFFFF",
                                        border: "2px solid #0F201D",
                                        padding: "6px 14px",
                                        fontSize: "17px",
                                        fontWeight: 700,
                                        color: "#0F201D",
                                    }}>
                                    #{tag}
                                </div>
                            ))}
                        </div>

                        <div
                            style={{
                                display: "flex",
                                fontSize: "19px",
                                fontWeight: 800,
                                color: "#0F201D",
                            }}>
                            atlash-hub.vercel.app
                        </div>
                    </div>
                </div>
            </div>
        ),
        { ...size },
    );
}
