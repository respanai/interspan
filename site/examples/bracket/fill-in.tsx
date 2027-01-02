"use client";
import { useState } from "react";
import { Avatar, Bracket, type BracketMatch } from "interspan/pages";

const drawn = [["Maya", "Alex"], ["Jo", "Ines"], ["Sam", "Noor"], ["Lena", "Theo"]];

export default function BracketFillIn() {
  const [picks, setPicks] = useState<(string | undefined)[][]>([[], [], []]);
  const sidesOf = (round: number, match: number) => (round === 0 ? drawn[match]! : [picks[round - 1]![2 * match], picks[round - 1]![2 * match + 1]]);
  // Another pick takes the one before out of every later round.
  const pick = (round: number, match: number, id: string) => {
    const was = picks[round]![match];
    setPicks(picks.map((row, i) => (i < round ? row : drawn.map((_, k) => (i === round && k === match ? id : i > round && row[k] === was ? undefined : row[k])))));
  };
  const matches = (round: number): BracketMatch[] =>
    Array.from({ length: 4 / 2 ** round }, (_, k) => {
      const sides = sidesOf(round, k), id = picks[round]![k];
      return { sides: sides.some(Boolean) ? sides.map((name) => (name ? { id: name, person: <Avatar name={name} showName /> } : null)) : [], pick: id ? { id, name: id } : undefined };
    });
  const winner = picks[2]![0];
  return <Bracket label="Winter cup" onPick={pick} champion={winner ? <Avatar size="profile" name={winner} showName /> : null} rounds={["Round 1", "Semifinals", "Final"].map((name, i) => ({ name, matches: matches(i) }))} />;
}
