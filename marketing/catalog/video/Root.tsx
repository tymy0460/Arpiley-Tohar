import React from 'react';import {Composition,Still} from 'remotion';import {Teaser} from './Teaser';import {Trailer} from './Trailer';import * as S from './Shorts';import {Ad,ADS,SIZES,Avatar,Banner} from './Ads';
const v={fps:30,width:1080,height:1920},w={fps:30,width:1920,height:1080};
const SH:[string,any,number][]=[['frog',S.S_frog,510],['choose',S.S_choose,570],['hero',S.S_hero,450],['know',S.S_know,450],['boss',S.S_boss,330],['chat',S.S_chat,510],['city',S.S_city,510],['duel',S.S_duel,420]];
export const Root=()=> <><Composition id="Teaser" component={Teaser} durationInFrames={1500} {...v}/><Composition id="Trailer" component={Trailer} durationInFrames={1890} {...v}/><Composition id="TrailerW" component={Trailer} durationInFrames={1890} {...w}/>
<Composition id="Play" component={S.Play} durationInFrames={900} {...v}/><Composition id="PlayW" component={S.Play} durationInFrames={900} {...w}/><Composition id="Bumper" component={S.Bumper} durationInFrames={180} {...v}/><Composition id="BumperW" component={S.Bumper} durationInFrames={180} {...w}/>
{SH.map(([id,c,d])=> <Composition key={id} id={'S-'+id} component={c} durationInFrames={d} {...v}/>)}
{S.RID.map((_,i)=> <Composition key={i} id={'R-'+(i+1)} component={S.Riddle as any} defaultProps={{i}} durationInFrames={240} {...v}/>)}
<Composition id="Idea" component={S.Idea} durationInFrames={210} {...v}/>
{ADS.map((a,i)=>Object.entries(SIZES).map(([k,[W,H]])=> <Still key={a.id+k} id={`A-${a.id}-${k}`} component={Ad as any} defaultProps={{i,k}} width={W} height={H}/>))}
<Still id="Avatar" component={Avatar} width={1000} height={1000}/><Still id="Banner" component={Banner} width={2560} height={1440}/></>;
