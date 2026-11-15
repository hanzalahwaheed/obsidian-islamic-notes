export interface HadithBook {
  /** Edition suffix in the hadith-api dataset, for example `bukhari`. */
  id: string;
  name: string;
  /** Typing aliases. They are normalized before matching. */
  aliases: string[];
}

export const BOOKS: HadithBook[] = [
  { id: "bukhari", name: "Sahih al-Bukhari", aliases: ["bukhari", "sahihbukhari"] },
  { id: "muslim", name: "Sahih Muslim", aliases: ["muslim", "sahihmuslim"] },
  {
    id: "abudawud",
    name: "Sunan Abi Dawud",
    aliases: ["abudawud", "abudaud", "abudawood", "dawud", "daud"],
  },
  { id: "tirmidhi", name: "Jami at-Tirmidhi", aliases: ["tirmidhi", "tirmizi", "termidhi"] },
  { id: "nasai", name: "Sunan an-Nasa'i", aliases: ["nasai", "nasaai"] },
  { id: "ibnmajah", name: "Sunan Ibn Majah", aliases: ["ibnmajah", "ibnmaja", "majah"] },
  { id: "malik", name: "Muwatta Malik", aliases: ["malik", "muwatta"] },
  { id: "nawawi", name: "Forty Hadith of an-Nawawi", aliases: ["nawawi", "forty"] },
  { id: "qudsi", name: "Forty Hadith Qudsi", aliases: ["qudsi", "hadithqudsi"] },
  { id: "dehlawi", name: "Forty Hadith of Shah Waliullah", aliases: ["dehlawi", "dehlavi"] },
];

/**
 * Sahih Muslim is cited by the Abdul-Baqi number, but the dataset indexes
 * single hadith by its own running number. These ranges map a cited number
 * to the dataset section file that holds it.
 * [section, first cited number, last cited number]
 */
export const MUSLIM_SECTIONS: Array<[number, number, number]> = [
  [1, 8, 222],
  [2, 223, 292],
  [3, 293, 376],
  [4, 377, 519],
  [5, 520, 684],
  [6, 685, 843],
  [7, 844, 883],
  [8, 884, 893],
  [9, 894, 900],
  [10, 901, 915],
  [11, 916, 978],
  [12, 979, 1078],
  [13, 1079, 1170],
  [14, 1171, 1176],
  [15, 1177, 1399],
  [16, 1400, 1443],
  [17, 1444, 1470],
  [18, 1471, 1491],
  [19, 1492, 1500],
  [20, 1501, 1510],
  [21, 1511, 1550],
  [22, 1551, 1613],
  [23, 1614, 1619],
  [24, 1620, 1626],
  [25, 1627, 1637],
  [26, 1638, 1645],
  [27, 1646, 1668],
  [28, 1669, 1683],
  [29, 1684, 1710],
  [30, 1711, 1721],
  [31, 1722, 1729],
  [32, 1730, 1817],
  [33, 1818, 1928],
  [34, 1929, 1959],
  [35, 1960, 1978],
  [36, 1979, 2064],
  [37, 2065, 2130],
  [38, 2131, 2159],
  [39, 2160, 2245],
  [40, 2246, 2254],
  [41, 2255, 2260],
  [42, 2261, 2275],
  [43, 2276, 2380],
  [44, 2381, 2547],
  [45, 2548, 2642],
  [46, 2643, 2664],
  [47, 2665, 2674],
  [48, 2675, 2735],
  [49, 2736, 2743],
  [50, 2744, 2771],
  [51, 2772, 2784],
  [52, 2785, 2821],
  [53, 2822, 2879],
  [54, 2880, 2955],
  [55, 2956, 3014],
  [56, 3015, 3033],
];
