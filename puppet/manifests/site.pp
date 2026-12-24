# BaselineOS — continuous baseline drift enforcement profile.
#
# Puppet converges every host every 30 minutes (runinterval), so ANY manual
# out-of-band edit (a changed sshd_config, a stopped service, a loosened
# sysctl) is reverted automatically on the next run. This is the runtime
# counterpart to the GitHub Actions terraform drift-check: Terraform owns
# cloud resources, Puppet owns the live OS baseline.
#
# Usage:
#   puppet apply --noop puppet/manifests/site.pp   # report-only dry run
#   puppet apply puppet/manifests/site.pp          # converge

node default {

  # --- SSH hardening (mirror of Ansible base_hardening) --------------------
  file { '/etc/ssh/sshd_config.d/99-baselineos-hardening.conf':
    ensure  => file,
    owner   => 'root',
    group   => 'root',
    mode    => '0600',
    content => @("END")
      Port 22
      PermitRootLogin no
      PasswordAuthentication no
      AllowUsers deploy
      X11Forwarding no
      ClientAliveInterval 300
      ClientAliveCountMax 2
      END
    ,
  }

  service { 'sshd':
    ensure    => running,
    enable    => true,
    subscribe => File['/etc/ssh/sshd_config.d/99-baselineos-hardening.conf'],
  }

  # --- Service users --------------------------------------------------------
  user { 'deploy':
    ensure     => present,
    shell      => '/bin/bash',
    home       => '/home/deploy',
    managehome => true,
  }

  user { 'monitoring':
    ensure     => present,
    shell      => '/usr/sbin/nologin',
    home       => '/nonexistent',
    managehome => false,
  }

  # --- Security services must always be running -----------------------------
  service { 'auditd':
    ensure => running,
    enable => true,
  }

  service { 'fail2ban':
    ensure => running,
    enable => true,
  }

  service { 'docker':
    ensure => running,
    enable => true,
  }

  service { 'nginx':
    ensure    => running,
    enable    => true,
    subscribe => File['/etc/nginx/sites-available/baselineos'],
  }

  # --- Runtime baselines -----------------------------------------------------
  file { '/etc/docker/daemon.json':
    ensure  => file,
    owner   => 'root',
    group   => 'root',
    mode    => '0644',
    content => @("END")
      {
        "log-driver": "json-file",
        "log-opts": { "max-size": "10m", "max-file": "3" },
        "live-restore": true,
        "no-new-privileges": true
      }
      END
    ,
  }

  # --- Kernel hardening (live values re-asserted every run) -----------------
  $sysctl_baseline = {
    'net.ipv4.conf.all.rp_filter'       => '1',
    'net.ipv4.ip_forward'               => '0',
    'net.ipv4.conf.all.send_redirects'  => '0',
    'kernel.randomize_va_startup'       => '2',
    'fs.protected_hardlinks'            => '1',
    'fs.protected_symlinks'             => '1',
  }

  $sysctl_baseline.each |String $key, String $value| {
    exec { "sysctl_${key}":
      command => "/sbin/sysctl -w ${key}=${value}",
      unless  => "/sbin/sysctl -n ${key} | grep -qx ${value}",
      path    => ['/sbin', '/usr/sbin', '/bin', '/usr/bin'],
    }
  }

  # --- Firewall baseline: deny by default, explicit allows only -------------
  # (Managed via UFW here so Puppet and Ansible agree on the live state.)
  exec { 'ufw_default_deny_incoming':
    command => '/usr/sbin/ufw default deny incoming',
    unless  => '/usr/sbin/ufw status | grep -qw "Status: active"',
    path    => ['/usr/sbin', '/sbin', '/usr/bin', '/bin'],
  }

  exec { 'ufw_allow_443':
    command => '/usr/sbin/ufw allow 443/tcp comment "HTTPS via nginx"',
    unless  => '/usr/sbin/ufw status | grep -q "443/tcp.*ALLOW"',
    path    => ['/usr/sbin', '/sbin', '/usr/bin', '/bin'],
  }

  # --- Convergence witness ---------------------------------------------------
  file { '/etc/baselineos.puppet-converged':
    ensure  => file,
    owner   => 'root',
    group   => 'root',
    mode    => '0644',
    content => "BaselineOS Puppet profile converged.\n", # timestamped by the Puppet report
  }
}
