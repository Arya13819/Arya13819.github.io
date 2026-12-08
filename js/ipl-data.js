/* ==========================================================================
   ipl-data.js: PLACEHOLDER data for the IPL explorer on /data.

   ⚠ THESE NUMBERS ARE NOT REAL IPL FIGURES. They are generated sample values
   so the dashboard has something to filter and chart. The page labels every
   chart built from this file as "Sample data".

   TODO(Arya): replace with the real aggregates from the ipl-data-analysis
   notebook (github.com/Arya13819/ipl-data-analysis), then set isSample: false
   and use real team names. Keep the same shape:
     seasons:  [year, ...]
     teams:    [name, ...]
     avgScore: { team: [average first-innings score per season, ...] }
     wins:     { team: [matches won per season, ...] }
   ========================================================================== */
export const IPL = {
  isSample: true,
  source: 'Sample data (placeholder), not real IPL figures',
  seasons: [2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020],
  teams: ['Team A', 'Team B', 'Team C', 'Team D', 'Team E', 'Team F', 'Team G', 'Team H'],
  avgScore: {
    'Team A': [149, 150, 158, 151, 163, 155, 158, 163, 163, 171, 161, 170, 159],
    'Team B': [144, 157, 151, 159, 151, 162, 159, 165, 163, 163, 159, 171, 167],
    'Team C': [155, 153, 161, 150, 150, 167, 159, 162, 170, 174, 166, 175, 166],
    'Team D': [148, 161, 163, 166, 167, 166, 162, 172, 171, 161, 170, 171, 165],
    'Team E': [160, 153, 152, 164, 162, 164, 161, 175, 172, 177, 165, 178, 173],
    'Team F': [159, 163, 162, 164, 172, 161, 169, 174, 174, 166, 165, 182, 179],
    'Team G': [152, 166, 170, 168, 162, 173, 168, 180, 182, 167, 175, 174, 184],
    'Team H': [161, 162, 162, 160, 171, 162, 163, 178, 175, 178, 186, 188, 175],
  },
  wins: {
    'Team A': [6, 8, 9, 10, 10, 4, 10, 8, 10, 10, 6, 4, 10],
    'Team B': [11, 4, 3, 8, 5, 6, 8, 3, 8, 7, 9, 8, 7],
    'Team C': [4, 7, 6, 8, 6, 10, 8, 4, 10, 3, 3, 3, 3],
    'Team D': [9, 4, 8, 4, 10, 10, 10, 8, 4, 8, 6, 11, 6],
    'Team E': [9, 4, 6, 9, 11, 8, 10, 8, 5, 5, 6, 8, 7],
    'Team F': [8, 11, 7, 4, 9, 5, 5, 8, 5, 6, 9, 10, 6],
    'Team G': [10, 5, 11, 8, 3, 5, 6, 6, 5, 8, 11, 4, 5],
    'Team H': [11, 9, 11, 6, 5, 10, 4, 11, 5, 10, 6, 10, 4],
  },
};
