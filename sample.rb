# Sonic Piに貼り付けて実行
# 映像: forest / moonsea / mountain / planet / shore / storm / sunset / undersea / wave
osc_send "localhost", 41234, "/scene", "moonsea"
osc_send "localhost", 41234, "/moon", 1.5, 0.86, 1 # 月の伸縮: 膨らむ大きさ、縮む深さ、速さ
use_bpm 100

live_loop :kick do
  osc_send "localhost", 41234, "/kick" # 月を伸縮させる合図
  sample :bd_haus, amp: 2
  sleep 1
end

live_loop :hat do
  sync :kick
  sleep 0.5
  sample :drum_cymbal_closed, amp: 0.6
end

live_loop :melody do
  use_synth :pluck
  play scale(:e3, :minor_pentatonic, num_octaves: 2).choose, release: 1.5
  sleep [0.5, 0.5, 1].choose
end
