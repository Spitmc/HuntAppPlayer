interface PlayerAvatarProps {
  nickname: string;
}

function PlayerAvatar({ nickname }: PlayerAvatarProps) {
  return (
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-base font-bold text-primary-dark uppercase"
    >
      {nickname.charAt(0)}
    </span>
  );
}

export default PlayerAvatar;
