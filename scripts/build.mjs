import {cpSync,mkdirSync,rmSync} from 'node:fs';
rmSync(new URL('../dist/',import.meta.url),{force:true,recursive:true});mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});cpSync(new URL('../public/',import.meta.url),new URL('../dist/',import.meta.url),{recursive:true});console.log('CD 3D publicado em dist.');
