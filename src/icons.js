const paths={
 map:'M3 5.3 9 3l6 2.4L21 3v15.6L15 21l-6-2.4L3 21z M9 3v15.6M15 5.4V21',
 network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
 tree:'M9 2h6v5H9zM2 17h6v5H2zM16 17h6v5h-6zM12 7v5M5 17v-5h14v5',
 layers:'m12 3 10 5-10 5L2 8z M2 12l10 5 10-5M2 16l10 5 10-5',
 guide:'M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v15h-5c-2 0-3 .5-4 2-1-1.5-2-2-4-2H3z M12 8v13',
 book:'M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2zM5 19c0-1 1-2 2-2h12M9 7h6m-6 4h4',
 lab:'M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 school:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
 building:'M3 21h18M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M16 9h4v12M8 7h1m3 0h1M8 11h1m3 0h1M8 15h1m3 0h1M10 21v-3h2v3',
 search:'M19 10.7A8 8 0 1 1 3 10.7a8 8 0 0 1 16 0ZM16.5 16.5 22 22',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
 plus:'M5 12h14m-7-7v14',minus:'M5 12h14',close:'m6 6 12 12M6 18 18 6',
 check:'m5 12 4 4 10-10',zoom:'M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5M10 10h4v4h-4z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
 right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',
 menu:'M4 6h16M4 12h16M4 18h16',list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 side:'M3 4h18v16H3zM9 4v16',grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
 users:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20v-1c0-3 3-5 8-5s8 2 8 5v1M18 5q4 3 0 6m2 4q2 1 2 4',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2c0-3 3-5 8-5s8 2 8 5v2',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM9 12l2 2 4-4',
 key:'M14 9a5.5 5.5 0 1 1 2 2L6 21H3v-4l3-3h3v-2h2zM17 6h.1',
 badge:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM8 14l-2 7 6-2 6 2-2-7M10 9l1 1 3-3',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5',folder:'M3 5h7l2 3h9v12H3zM3 11h18',
 window:'M3 4h18v16H3zM3 9h18M6 6.5h.2m3 0h.2M7 13h4m-4 3h8',
 link:'M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7L11 5M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l2-2',
 ticket:'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM14 6v2m0 3v2m0 3v2',
 sync:'M3 11a9 9 0 0 1 15-5l3 3m0-6v6h-6M21 13a9 9 0 0 1-15 5l-3-3m0 6v-6h6',
 blocks:'m3 5 4-2 4 2v5l-4 2-4-2zM14 4h7v7h-7zM3 15h7v6H3zm11 0h7v6h-7z',
 box:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
 boxes:'M12 2 6 5v6l6 3 6-3V5zM6 5l6 3 6-3M12 8v6M6 11l-4 2v6l6 3 4-2 4 2 6-3v-6l-4-2M12 14v6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c5 4 5 16 0 20-5-4-5-16 0-20z',
 graph:'M6 6 18 5 7 17l10 1M6 6l1 11m11-12-1 13M4 4h4v4H4zm12-1h4v4h-4zM5 15h4v4H5zm10 1h4v4h-4z',
 database:'M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6ZM4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 monitor:'M3 4h18v13H3zM8 21h8M12 17v4',
 server:'M3 4h18v6H3zM3 14h18v6H3zM7 7h.2M7 17h.2',
 filter:'M3 4h18l-7 9v6l-4 2v-8z',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 activity:'M2 12h4l4-9 4 18 4-9h4',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',video:'M3 6h12v12H3zM15 10l6-3v10l-6-3',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
 spark:'m10 3 2.4 6.6L19 12l-6.6 2.4L10 21l-2.4-6.6L1 12l6.6-2.4zM19 2v5m-2.5-2.5h5',
 edit:'m4 16 12-12 4 4L8 20l-5 1zM13 7l4 4',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 bookmark:'M6 3h12v18l-6-4-6 4z',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 upload:'M12 16V4M7 9l5-5 5 5M4 16v5h16v-5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 4v.1',
 sparkline:'M3 3v18h18M7 16l5-7 4 3 5-7',
 route:'M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM21 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10',
 star:'M12 2 15 9 22 9.5 16.5 14.5 18 22 12 18 6 22 7.5 14.5 2 9.5 9 9Z',
 home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
 cloud:'M6 19a5 5 0 1 1 .5-10A6.5 6.5 0 0 1 19 10a4.5 4.5 0 0 1-1 9z',
 copy:'M9 8h12v13H9zM5 17H3V3h12v2'
};
const svg=(body,size=20,box=24)=>`<svg width="${size}" height="${size}" viewBox="0 0 ${box} ${box}" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
function icon(id,size=18){return svg(`<path d="${paths[id]||paths.box}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,size)}
const brandmark=()=>svg('<path d="M3 19.9 17 27l14-7.1v6L17 33 3 25.9Z" fill="#62baff"/><path d="m3 11.1 14 7.1 14-7.1v6L17 24.2 3 17.1Z" fill="#347cf5"/><path d="M1 8.4 17 .5l16 7.9L17 16.3Z" fill="#2055ec"/><path d="M17 .5v15.8l16-7.9Z" fill="#398dfa"/>',34,34);
const art={
 building:'<path d="M3 15 18 8v25H3Z" fill="#3d79e7"/><path d="M12 6 27 2v31H12Z" fill="#1f50c8"/><path d="M20 10 33 15v18H20Z" fill="#5fb9f9"/><path stroke="#e5f3ff" stroke-width="2" d="M15 10h3m-3 5h3m-3 5h3m-3 5h3M6 18h3m-3 5h3m-3 5h3m15-10h5m-5 5h5m-5 5h5"/>',
 users:'<circle cx="24" cy="10" r="6" fill="#39b9d9"/><path fill="#1b9fc0" d="M15 20c0-6 19-6 19 0v4c0 8-19 8-19 0Z"/><circle cx="13" cy="11" r="7.3" fill="#468afa"/><path d="M2 24c0-6 22-6 22 0v2c0 10-22 10-22 0Z" fill="#285ddd"/>',
 blocks:'<rect x="3" y="4" width="13" height="13" rx="2.1" fill="#7465f3"/><rect x="3" y="20" width="13" height="13" rx="2.1" fill="#5143cc"/><rect x="19" y="20" width="13" height="13" rx="2.1" fill="#9b82fc"/><path d="m25.5 2 8.4 8.4-8.4 8.4-8.4-8.4Z" fill="#8172fb"/>',
 window:'<rect x="2" y="4" width="31" height="25" rx="3" fill="#6344c7"/><path d="M4 10h27v16H4Z" fill="#e5dcff"/><circle cx="6" cy="7" r="1" fill="white"/><circle cx="9" cy="7" r="1" fill="white"/><path d="M8 14h11v2H8zm0 5h7v2H8z" fill="#9d72fc"/><path d="m26 16 8 4v9l-8 4-8-4v-9Z" fill="#6844cf"/><path d="m26 16 8 4-8 4-8-4Z" fill="#a18af3"/><path d="M26 24v9l-8-4v-9Z" fill="#8164e7"/>',
 shield:'<path d="M18 2 32 7v10c0 8-7 14-14 18C11 31 4 25 4 17V7z" fill="#1179cf"/><path d="M18 2v33C11 31 4 25 4 17V7z" fill="#3ab9ee"/><path d="m11 17 5 5 9-10" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4"/>',
 graph:'<path d="M6 9 19 5l11 8-9 17L5 25Zm0 0 15 21M5 25l25-12M19 5l2 25" stroke="#4a92d5" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6" cy="9" r="4.4" fill="#158beb"/><circle cx="19" cy="5" r="4" fill="#22b9d6"/><circle cx="30" cy="13" r="4.5" fill="#7250dc"/><circle cx="21" cy="30" r="4.8" fill="#026fc7"/><circle cx="5" cy="25" r="4" fill="#14a490"/>'
};
function mark(id,size=30){
 if(marks[id])return `<img src="${marks[id]}" width="${size}" height="${size}" alt="" draggable="false" class="mark">`;
 if(art[id])return svg(art[id],size,36);
 return `<span class="micon" style="--ms:${size}px">${icon(id,Math.round(size*.71))}</span>`;
}
