/** All pictures, drawn by hand as SVG on a 48 by 48 field. Every good keeps its own outline, not only its own colour. */

const shine = (x: number, y: number, rx: number, ry: number, turn = -30) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".45" transform="rotate(${turn} ${x} ${y})"/>`

const kernels = () => {
  let out = ''
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      out += `<circle cx="${20 + col * 4}" cy="${11 + row * 4.6 + (col % 2) * 1.6}" r="1.7" fill="#fff3a6"/>`
    }
  }
  return out
}

export const GOOD_ART: Readonly<Record<string, string>> = {
  tomato: `<path d="M24 13c10-4 18 3 18 13 0 9-8 16-18 16S6 35 6 26c0-10 8-17 18-13z" fill="#dd3f34"/>
    <path d="M24 42c10 0 18-7 18-16 0-3-.7-5.600-2-7.700 0 12-8 19-20 19.300-3 .1-5.600-.4-7.800-1.300C15.500 40 19.600 42 24 42z" fill="#b82d29"/>
    <path d="M24 14l-7-5 1 5-7 1 8 3 5 5 5-5 8-3-7-1 1-5z" fill="#4c8f3a"/><path d="M24 14V6" stroke="#3b7430" stroke-width="3" stroke-linecap="round"/>${shine(14, 24, 3, 5, 25)}`,
  banana: `<path d="M9 13c1 17 13 27 30 24 2-.4 2.600-3 .7-3.700C27 31 18 24 14 11.500 13 9 9 10 9 13z" fill="#f6cf3c"/>
    <path d="M9 13c1 17 13 27 30 24 2-.4 2.600-3 .7-3.700-14 3-26-5-28.700-22.500C9.700 10.800 9 11.700 9 13z" fill="#d9a91f"/>
    <path d="M14 11.500c5 11 13 18 25.700 21.800" stroke="#fff0a0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M9.500 12.500L8.500 7h4.500l1 5z" fill="#6f5a22"/><circle cx="40" cy="35.300" r="2" fill="#6f5a22"/>`,
  watermelon: `<circle cx="24" cy="25" r="18" fill="#3f8f45"/>
    <path d="M24 7c-4 6-4 30 0 36M14 10c-5 9-5 21 0 30M34 10c5 9 5 21 0 30" stroke="#1f5d2c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M24 7c1-3 3-4 5-4" stroke="#7a5b2e" stroke-width="2.500" fill="none" stroke-linecap="round"/>${shine(15, 17, 3, 5, 30)}`,
  melon: `<ellipse cx="24" cy="26" rx="18" ry="14.500" fill="#e9b945"/>
    <path d="M7 22c10 4 24 4 34 0M7 30c10-3 24-3 34 0M17 13c-4 8-4 18 0 26M31 13c4 8 4 18 0 26M24 12v28" stroke="#fbe6a4" stroke-width="1.800" fill="none"/>
    <path d="M24 12c0-4 1-6 4-7" stroke="#7a8a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  basil: `<path d="M15 28h18l-2 14c-.2 1.200-1 2-2 2H19c-1 0-1.800-.8-2-2z" fill="#d7f0f7"/><path d="M15.800 33h16.400L31 42c-.2 1.200-1 2-2 2H19c-1 0-1.800-.8-2-2z" fill="#8ccbe0"/>
    <path d="M24 38V18" stroke="#3f7f35" stroke-width="2.500"/>
    <path d="M24 24c-9 2-14-2-15-9 7-1 14 2 15 9zM24 24c9 2 14-2 15-9-7-1-14 2-15 9z" fill="#4a9a3e"/>
    <path d="M24 18c-6-3-7-9-3-14 2 1 3 2 3 2s1-1 3-2c4 5 3 11-3 14z" fill="#66b553"/><path d="M12 17l11 6M36 17l-11 6" stroke="#2f7030" stroke-width="1.200"/>`,
  honey: `<path d="M10 17h28c2 3 2 6 2 12 0 7-1 14-5 14H13c-4 0-5-7-5-14 0-6 0-9 2-12z" fill="#eda41d"/>
    <path d="M10 17h28l1.300 4H8.700z" fill="#ffd873"/><rect x="9" y="8" width="30" height="8.500" rx="3" fill="#8a4b22"/><path d="M12 11h24" stroke="#c07a45" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 24l6 3.500v7L24 38l-6-3.500v-7z" fill="#fff4d2" stroke="#8a4b22" stroke-width="1.800"/>`,
  flour: `<path d="M12 12h24l4 29c.2 1.700-1 3-2.600 3H10.600C9 44 7.800 42.700 8 41z" fill="#fbf6ea"/><path d="M36 12l4 29c.2 1.700-1 3-2.600 3H31l-1-32z" fill="#ded3bd"/>
    <path d="M12 12l-1-6 5 2 4-3 4 3 4-3 4 3 5-2-1 6z" fill="#e9dfca"/>
    <path d="M23 38V23M23 27c-4 0-5-2-5-5 4 0 5 2 5 5zM23 27c4 0 5-2 5-5-4 0-5 2-5 5zM23 33c-4 0-5-2-5-5 4 0 5 2 5 5zM23 33c4 0 5-2 5-5-4 0-5 2-5 5z" fill="#c99a3a" stroke="#c99a3a" stroke-width="1.400" stroke-linejoin="round"/>`,
  rice: `<rect x="11" y="13" width="26" height="31" rx="5" fill="#e4f1f4"/><path d="M11 23c8-3 18 3 26 0v16a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z" fill="#fffdf4"/>
    <g stroke="#cdbf9b" stroke-width="2" stroke-linecap="round"><path d="M16 29l3 1M24 28l2 2M31 29l-2 2M17 36l2-2M23 35l3 1M31 37l1-3M21 40l3 0M28 41l2-1"/></g>
    <rect x="13" y="6" width="22" height="8" rx="2.500" fill="#4b7f94"/><path d="M16 9h16" stroke="#86b7c9" stroke-width="2" stroke-linecap="round"/>`,
  oil: `<path d="M20 10h8v7c0 3 6 4 6 10v14c0 2-1 3-3 3H17c-2 0-3-1-3-3V27c0-6 6-7 6-10z" fill="#f2cf4a"/>
    <path d="M28 17c0 3 6 4 6 10v14c0 2-1 3-3 3h-4V17z" fill="#d6a92a"/><rect x="19" y="4" width="10" height="7" rx="1.800" fill="#3c7a3f"/>
    <g fill="#fff"><circle cx="24" cy="33" r="6.500"/></g><g fill="#eaa61b"><circle cx="24" cy="28.800" r="2"/><circle cx="24" cy="37.200" r="2"/><circle cx="19.800" cy="33" r="2"/><circle cx="28.200" cy="33" r="2"/><circle cx="21" cy="30" r="2"/><circle cx="27" cy="30" r="2"/><circle cx="21" cy="36" r="2"/><circle cx="27" cy="36" r="2"/></g><circle cx="24" cy="33" r="3" fill="#5b3a1b"/>`,
  sugar: `<path d="M7 29l10-5 10 5v11l-10 5-10-5z" fill="#fff"/><path d="M17 34l10-5v11l-10 5z" fill="#d5dfe6"/><path d="M7 29l10 5v11L7 40z" fill="#eef3f6"/>
    <path d="M22 26l10-5 10 5v11l-10 5-5-2.500V29z" fill="#fff"/><path d="M32 31l10-5v11l-10 5z" fill="#d5dfe6"/><path d="M27 29l5 2v11l-5-2.500z" fill="#eef3f6"/>
    <path d="M14 11l10-5 10 5v10l-10 5-10-5z" fill="#fff"/><path d="M24 16l10-5v10l-10 5z" fill="#d5dfe6"/><path d="M14 11l10 5v10l-10-5z" fill="#eef3f6"/>`,
  milk: `<path d="M14 17l5-8h13l3 8v24c0 1.700-1.300 3-3 3H17c-1.700 0-3-1.300-3-3z" fill="#fff"/><path d="M28 17l4-8 3 8v24c0 1.700-1.300 3-3 3h-4z" fill="#d4dfe8"/>
    <rect x="18" y="4" width="15" height="6" rx="1.500" fill="#3f79b8"/><path d="M14 27c5-3 9 3 14 0v12c-5 3-9-3-14 0z" fill="#3f79b8"/>
    <path d="M21 29c2 2.500 2.500 3.500 2.500 4.500a2.500 2.500 0 0 1-5 0c0-1 .5-2 2.500-4.500z" fill="#fff"/>`,
  eggs: `<path d="M13 9c5 0 8.500 8 8.500 13.500S18 31 13 31s-8.500-3-8.500-8.500S8 9 13 9z" fill="#f7e3cb"/><path d="M35 9c5 0 8.500 8 8.500 13.500S40 31 35 31s-8.500-3-8.500-8.500S30 9 35 9z" fill="#f7e3cb"/>
    <path d="M24 7c5 0 9 8 9 14.500S29 31 24 31s-9-3-9-9.500S19 7 24 7z" fill="#e9b98f"/>${shine(20.500, 16, 1.800, 4, 20)}
    <path d="M3 27l5-3 5.500 4 5-4 5.500 4 5.500-4 5 4 5.500-4 5 3-3 13c-.4 1.800-1.700 3-3.500 3h-29c-1.800 0-3.100-1.200-3.500-3z" fill="#8b98a8"/><path d="M4.500 33h39" stroke="#6b7889" stroke-width="2"/>`,
  butter: `<path d="M5 28l12-10h26l-9 10z" fill="#ffe98a"/><path d="M5 28h29v12H5z" fill="#f6d04e"/><path d="M34 28l9-10v11l-9 11z" fill="#d9ab2c"/>
    <path d="M16 28l10.500-10H43l-9 10v12H16z" fill="#fff" opacity=".92"/><path d="M34 28l9-10v11l-9 11z" fill="#cfd8df"/><path d="M20 32.500h10M20 36h7" stroke="#4f86b0" stroke-width="2" stroke-linecap="round"/>`,
  cheese: `<path d="M4 26L32 10c6 1 11 7 12 14z" fill="#ffdf7a"/><path d="M4 26l40-2v16H4z" fill="#f4b93a"/>
    <g fill="#d3902014"/><g fill="#cf8f22"><circle cx="13" cy="33" r="3.600"/><circle cx="26" cy="30" r="2.600"/><circle cx="34" cy="35.500" r="3.800"/><circle cx="22" cy="37.500" r="2"/></g><ellipse cx="30" cy="18" rx="3.500" ry="1.800" fill="#dba53a"/>`,
  apple: `<path d="M24 15c4-4 17-4 17 10 0 10-7 19-12 19-2 0-3-1-5-1s-3 1-5 1C14 44 7 35 7 25 7 11 20 11 24 15z" fill="#7dbb3c"/>
    <path d="M24 43c2 0 3 1 5 1 5 0 12-9 12-19 0-4-1-7-2.700-9C39 29 33 39 20 43.800c1.600-.1 2.500-.8 4-.8z" fill="#5c9a2b"/>
    <path d="M24 16c0-5 1-8 3-11" stroke="#6b4423" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M26 10c3-5 8-6 12-5-1 5-6 8-12 5z" fill="#3f8a3a"/>${shine(14, 23, 2.600, 5, 20)}`,
  grape: `<g fill="#6b3fa0"><circle cx="14" cy="18" r="6"/><circle cx="24" cy="17" r="6"/><circle cx="34" cy="18" r="6"/><circle cx="19" cy="27" r="6"/><circle cx="29" cy="27" r="6"/><circle cx="24" cy="37" r="6"/></g>
    <g fill="#a57bd6"><circle cx="12.500" cy="16" r="1.900"/><circle cx="22.500" cy="15" r="1.900"/><circle cx="32.500" cy="16" r="1.900"/><circle cx="17.500" cy="25" r="1.900"/><circle cx="27.500" cy="25" r="1.900"/><circle cx="22.500" cy="35" r="1.900"/></g>
    <path d="M24 13V5" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M25 9c4-6 10-5 13-2-3 5-9 6-13 2z" fill="#4c9440"/>`,
  cherry: `<path d="M15 30C16 18 22 10 32 6c1 8 3 14 3 22" stroke="#5b7f2d" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M32 6C25 2 18 4 15 9c6 3 13 2 17-3z" fill="#4c9440"/>
    <circle cx="14" cy="34" r="9" fill="#a3152f"/><circle cx="34" cy="33" r="9" fill="#8a0f29"/>${shine(11, 31, 1.800, 3, 30)}${shine(31, 30, 1.800, 3, 30)}`,
  strawberry: `<path d="M24 14c9-5 17 0 16 8-1 10-10 21-16 22C18 43 9 32 8 22c-1-8 7-13 16-8z" fill="#e8364a"/>
    <g fill="#ffe08a"><ellipse cx="16" cy="24" rx="1.300" ry="2"/><ellipse cx="24" cy="23" rx="1.300" ry="2"/><ellipse cx="32" cy="24" rx="1.300" ry="2"/><ellipse cx="20" cy="31" rx="1.300" ry="2"/><ellipse cx="28" cy="31" rx="1.300" ry="2"/><ellipse cx="24" cy="38" rx="1.300" ry="2"/></g>
    <path d="M24 17l-5 2-3-3-7-1 6-4 4 0 5-4 5 4 4 0 6 4-7 1-3 3z" fill="#4c9440"/><path d="M24 9V4" stroke="#3b7430" stroke-width="2.600" stroke-linecap="round"/>`,
  apricot: `<circle cx="24" cy="27" r="16.500" fill="#f39a3e"/><path d="M35 14.700A16.500 16.500 0 0 1 12 38.500C24 42 38 30 35 14.700z" fill="#e0742c"/>
    <path d="M24 11c-6 8-6 24 0 32.500" stroke="#c75f22" stroke-width="2.200" fill="none"/><path d="M24 12c0-3 0-5 1-7" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M26 10c5-6 11-5 14-2-3 5-9 6-14 2z" fill="#6aa844"/>${shine(15, 22, 2.500, 4.500, 25)}`,
  carrot: `<path d="M31 14c5 3 5 8 2 12C27 34 16 41 7 43c-1 0-2-1-2-2C8 32 15 21 22 15c3-3 6-3 9-1z" fill="#ef7f26"/>
    <path d="M33 26C27 34 16 41 7 43c-1 0-2-1-2-2 0-.3.2-.9.400-1.600C16 37 27 28 34.400 19c.6 2.300 0 4.800-1.400 7z" fill="#cf6417"/>
    <path d="M22 21l4 4M16 28l4 4M24 31l3 2" stroke="#b9530f" stroke-width="1.800" stroke-linecap="round"/>
    <path d="M30 15c-3-5-1-9 1-11 2 3 2 6 1 10 2-5 6-7 9-7 0 4-3 7-8 8 5-1 9 0 11 3-4 2-9 2-14-3z" fill="#4c9a3c"/>`,
  beet: `<path d="M24 18c11-3 17 3 16 11-1 7-8 11-13 12-1 1-2 3-3 5-1-2-2-4-3-5-5-1-12-5-13-12-1-8 5-14 16-11z" fill="#8c2150"/><path d="M24 46c1-2 2-4 3-5 5-1 12-5 13-12 .3-2.700-.2-5-1.300-7C37 33 30 38 20 38.500c1.500 1.500 3 4.500 4 7.500z" fill="#6b153b"/>
    <path d="M24 19c-1-6-5-8-8-14M24 19V4M24 19c1-6 5-8 8-14" stroke="#c4376f" stroke-width="2.200" fill="none" stroke-linecap="round"/>
    <path d="M17 12c-6-1-8-6-6-10 5 1 7 5 6 10zM31 12c6-1 8-6 6-10-5 1-7 5-6 10zM24 10c-3-3-3-6 0-9 3 3 3 6 0 9z" fill="#4c9440"/>${shine(15, 27, 2.300, 4, 25)}`,
  cabbage: `<circle cx="24" cy="25" r="18.500" fill="#8cc46a"/><path d="M8 17c7 0 13 5 16 14 3-9 9-14 16-14M12 38c1-8 6-9 12-7 6-2 11-1 12 7" stroke="#e3f3cf" stroke-width="2.200" fill="none" stroke-linecap="round"/>
    <path d="M24 31V43M24 7c-6 4-8 11 0 24 8-13 6-20 0-24z" fill="#b9e097" stroke="#6da74e" stroke-width="1.500"/><path d="M24 11v20" stroke="#6da74e" stroke-width="1.500"/>`,
  broccoli: `<path d="M19 26h10l2 14c.3 2-1 4-3 4h-8c-2 0-3.300-2-3-4z" fill="#a9cf78"/><path d="M20 30l-7-6M28 30l7-6" stroke="#a9cf78" stroke-width="5" stroke-linecap="round"/>
    <g fill="#2f7a3b"><circle cx="13" cy="20" r="8"/><circle cx="35" cy="20" r="8"/><circle cx="24" cy="14" r="10"/><circle cx="24" cy="23" r="7"/></g>
    <g fill="#5aa556"><circle cx="21" cy="10" r="2"/><circle cx="28" cy="13" r="2"/><circle cx="11" cy="18" r="2"/><circle cx="36" cy="17" r="2"/><circle cx="22" cy="19" r="2"/></g>`,
  corn: `<path d="M24 5c7 3 9 12 8 21-.6 7-4 14-8 17-4-3-7.400-10-8-17-1-9 1-18 8-21z" fill="#f4c22f"/>${kernels()}
    <path d="M24 44C12 42 7 32 9 19c8 5 13 13 15 25z" fill="#5fa544"/><path d="M24 44c12-2 17-12 15-25-8 5-13 13-15 25z" fill="#458a37"/>`,
  onion: `<path d="M24 11c2 5 16 7 16 19 0 8-7 13-16 13S8 38 8 30c0-12 14-14 16-19z" fill="#d68a35"/><path d="M24 12c-6 8-8 21-3 31M24 12c6 8 8 21 3 31M23 13c-10 7-13 17-9 26M25 13c10 7 13 17 9 26" stroke="#a5611c" stroke-width="1.600" fill="none"/>
    <path d="M24 13c-1-4-3-5-3-9M24 13c1-4 3-5 4-8" stroke="#b7863f" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M20 43l-2 3M24 43v3M28 43l2 3" stroke="#8a6a3a" stroke-width="1.600" stroke-linecap="round"/>`,
  garlic: `<path d="M24 14c4 5 17 9 17 19 0 7-6 10-10 9-2 1.500-5 1.500-7 1-2 .5-5 .5-7-1-4 1-10-2-10-9 0-10 13-14 17-19z" fill="#fbf6ee"/>
    <path d="M24 15c-6 7-9 17-7 27M24 15c6 7 9 17 7 27" stroke="#b79bbb" stroke-width="2" fill="none"/><path d="M9 31c1-5 5-9 9-12M39 31c-1-5-5-9-9-12" stroke="#dcc9de" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M22 16c1-4 0-8-1-12h5c0 4 0 8 0 12z" fill="#e6dcc7"/>`,
  pumpkin: `<ellipse cx="13" cy="28" rx="9" ry="13" fill="#e07b1f"/><ellipse cx="35" cy="28" rx="9" ry="13" fill="#c9640f"/><ellipse cx="18.500" cy="28" rx="8.500" ry="14.500" fill="#f0912f"/><ellipse cx="29.500" cy="28" rx="8.500" ry="14.500" fill="#e6821f"/><ellipse cx="24" cy="28.500" rx="7" ry="15" fill="#f8a544"/>
    <path d="M22 14c0-4-1-6-4-8l5-2c3 2 4 6 4 10z" fill="#5f7d2f"/><path d="M27 10c4-4 9-4 12-1-3 4-8 5-12 1z" fill="#6aa844"/>`,
  potato: `<path d="M9 20c4-9 15-12 23-8 8 3 12 12 8 20s-14 11-22 8C8 37 5 29 9 20z" fill="#c89a5b"/><path d="M40 32c-4 8-14 11-22 8-4-1.300-7-3.300-9-6 9 3 24 0 31-15 1.600 4 1.800 8.800 0 13z" fill="#a67a3f"/>
    <g stroke="#7d5727" stroke-width="2" stroke-linecap="round"><path d="M17 21l3-1M28 18l3 1M22 30l3 0M32 28l2-2M14 29l2 1"/></g>`,
  sweetpotato: `<path d="M4 33c5-3 8-14 19-18 8-3 14-2 21-7-1 9-4 21-14 27-9 5-17 2-26-2z" fill="#b5523f"/><path d="M4 33c9 4 17 7 26 2C40 29 43 17 44 8c-1 .7-2 1.300-3 1.800C39 22 30 33 12 33.500c-3 .1-5.500 0-8-.5z" fill="#8f3a30"/>
    <path d="M16 24l4 2M25 19l3 2M30 27l3-1M21 32l3-1" stroke="#6e271f" stroke-width="1.900" stroke-linecap="round"/>`,
}

/** Marks of the places: on every chip, crate label and page of the handbook. */
export const PLACE_ART: Readonly<Record<string, string>> = {
  counter: '<path d="M3 9h18v3H3zM5 12h3v9H5zM16 12h3v9h-3z"/><path d="M9 8a3.500 3.500 0 0 1 7 0z"/>',
  cupboard: '<path fill-rule="evenodd" d="M4 3h16v17H4zM6 5v13h5V5zm7 0v13h5V5z"/><path d="M8.500 10.500H10v3H8.500zM14 10.500h1.500v3H14zM5 20h3v2H5zM16 20h3v2h-3z"/>',
  cold: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  fruit: '<circle cx="7.500" cy="16.500" r="4.500"/><circle cx="17" cy="16.500" r="4.500"/><path d="M7.500 13C8 8 11 5 15 3c1 4 2 7 2 10" fill="none" stroke="currentColor" stroke-width="2"/>',
  veg: '<path d="M4 20C3 9 9 3 21 3c0 12-6 18-14 16.500L4.500 22z"/><path d="M7 17l8-8" stroke="var(--chip,#fff)" stroke-width="1.800" stroke-linecap="round"/>',
  airy: '<path d="M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h8a2.500 2.500 0 1 1-2.500 2.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  dark: '<path d="M20 15A9 9 0 1 1 10 3a7.500 7.500 0 0 0 10 12z"/>',
}

export const BAG_ART = `<path d="M10 13l4-6 4 3 6-4 6 4 4-3 4 6 2 29c0 1.700-1 3-3 3H11c-2 0-3-1.300-3-3z" fill="#c79a63"/><path d="M34 13h4l2 29c0 1.700-1 3-3 3h-6z" fill="#a97c47"/><path d="M10 13h28" stroke="#8c6434" stroke-width="2"/>
  <text x="23" y="36" text-anchor="middle" font-size="18" font-weight="700" fill="#6d4a22" font-family="system-ui,sans-serif">?</text>`

const icon = (body: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

export const ICONS = {
  undo: icon('<path d="M9 5L4 10l5 5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>'),
  hint: icon('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.7.6 1 1.200 1 2h5c0-.8.3-1.400 1-2A6 6 0 0 0 12 3z"/>'),
  labels: icon('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.300"/>'),
  restart: icon('<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20 3v4.500h-4.500"/>'),
  menu: icon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  endless: icon('<path d="M12 12c-2-3-4-4.500-6-4.500a4.500 4.500 0 0 0 0 9c2 0 4-1.500 6-4.500s4-4.500 6-4.500a4.500 4.500 0 0 1 0 9c-2 0-4-1.500-6-4.500z"/>'),
  book: icon('<path d="M5 4h14v16H5zM5 12h14M9 8h2M9 16h2"/>'),
}

export const goodSvg = (id: string): string => `<svg viewBox="0 0 48 48" aria-hidden="true">${GOOD_ART[id] ?? ''}</svg>`
const BAG_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1 12.500H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/></svg>'
export const dailySvg = (): string => BAG_ICON
export const placeSvg = (id: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${PLACE_ART[id] ?? ''}</svg>`
